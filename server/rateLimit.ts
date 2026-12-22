import crypto from 'node:crypto';

// In-memory fallback used ONLY in non-production environments (or documented fallback if DB table is absent).
const devMemoryBuckets = new Map<string, number[]>();

function hashKey(rawKey: string): string {
  const salt = process.env.RATE_LIMIT_SALT || 'curve-studio-rl';
  return crypto.createHash('sha256').update(`${salt}:${rawKey}`).digest('hex');
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return { url, key };
  } catch {
    return null;
  }
}

function checkMemoryRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (devMemoryBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= limit) {
    devMemoryBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  devMemoryBuckets.set(key, timestamps);

  if (devMemoryBuckets.size > 500) {
    for (const [bucketKey, list] of devMemoryBuckets.entries()) {
      const fresh = list.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) {
        devMemoryBuckets.delete(bucketKey);
      } else {
        devMemoryBuckets.set(bucketKey, fresh);
      }
    }
  }
  return true;
}

/**
 * Persistent rate limiter backed by Supabase PostgreSQL (`public.rate_limit_events`).
 * Hashes client IPs before storage so raw IPs are never persisted in plaintext.
 */
export async function checkPersistentRateLimit(
  rawKey: string,
  limit = 6,
  windowMs = 10 * 60 * 1000,
): Promise<boolean> {
  const hashedKey = hashKey(rawKey);
  const sb = getSupabaseConfig();

  if (!sb) {
    return checkMemoryRateLimit(hashedKey, limit, windowMs);
  }

  const sinceIso = new Date(Date.now() - windowMs).toISOString();

  try {
    const countParams = new URLSearchParams({
      select: 'id',
      bucket_key: `eq.${hashedKey}`,
      created_at: `gte.${sinceIso}`,
    });

    const countRes = await fetch(
      `${sb.url}/rest/v1/rate_limit_events?${countParams.toString()}`,
      {
        method: 'GET',
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
          Prefer: 'count=exact',
          Range: '0-0',
        },
      },
    );

    if (countRes.ok) {
      const contentRange = countRes.headers.get('content-range') || '';
      const totalStr = contentRange.split('/')[1];
      const total = totalStr && totalStr !== '*' ? Number(totalStr) : 0;

      if (Number.isFinite(total) && total >= limit) {
        return false;
      }

      // Record event (best effort)
      await fetch(`${sb.url}/rest/v1/rate_limit_events`, {
        method: 'POST',
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bucket_key: hashedKey }),
      });

      // Occasional opportunistic pruning of expired rows (> 24h)
      if (Math.random() < 0.05) {
        const pruneBefore = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const pruneParams = new URLSearchParams({
          created_at: `lt.${pruneBefore}`,
        });
        void fetch(`${sb.url}/rest/v1/rate_limit_events?${pruneParams.toString()}`, {
          method: 'DELETE',
          headers: {
            apikey: sb.key,
            Authorization: `Bearer ${sb.key}`,
          },
        }).catch(() => {});
      }

      return true;
    }

    console.warn(
      `[rate-limit] Supabase rate_limit_events returned ${countRes.status}; ensure migration 002 is applied.`,
    );
  } catch (err) {
    console.warn(
      '[rate-limit] Persistent check unavailable:',
      err instanceof Error ? err.message : 'unknown',
    );
  }

  // Fallback to bounded in-memory limiter if the optional rate_limit_events table isn't ready yet
  return checkMemoryRateLimit(hashedKey, limit, windowMs);
}
