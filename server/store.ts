import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { sampleProducts } from '../src/data/sampleProducts.ts';
import type {
  Product,
  ProductCategory,
  ProductSpec,
  SavedEnquiry,
} from '../src/types/studio.ts';
import { isSafeHttpsUrl, isValidSlug } from './validation.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ENQUIRIES_FILE = path.resolve(DATA_DIR, 'enquiries.json');
const devInMemoryEnquiries: SavedEnquiry[] = [];

export class DatabaseConfigurationError extends Error {
  constructor(message = 'Database service is not configured.') {
    super(message);
    this.name = 'DatabaseConfigurationError';
  }
}

export class DatabaseOperationError extends Error {
  constructor(message = 'Database operation failed.', cause?: unknown) {
    super(message, { cause });
    this.name = 'DatabaseOperationError';
  }
}

export function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === 'production';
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

function normalizeSpecs(raw: unknown): ProductSpec[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { label: unknown; value: unknown } =>
        Boolean(item) && typeof item === 'object' && 'label' in item && 'value' in item,
    )
    .map((item) => ({
      label: String(item.label ?? '').trim(),
      value: String(item.value ?? '').trim(),
    }))
    .filter((item) => item.label.length > 0 && item.value.length > 0);
}

function normalizeProductRow(
  row: Product & { product_links?: Product['links'] },
): Product {
  const rawLinks = Array.isArray(row.product_links)
    ? row.product_links
    : Array.isArray(row.links)
      ? row.links
      : [];

  return {
    ...row,
    gallery_urls: Array.isArray(row.gallery_urls)
      ? row.gallery_urls.filter(isSafeHttpsUrl)
      : [],
    features: Array.isArray(row.features) ? row.features : [],
    specs: normalizeSpecs(row.specs),
    availability_note: row.availability_note ?? null,
    android_status: row.android_status ?? null,
    ios_status: row.ios_status ?? null,
    links: rawLinks.filter((l) => l && l.is_active && isSafeHttpsUrl(l.url)),
  };
}

async function persistEnquiryDevOnly(enquiry: SavedEnquiry): Promise<void> {
  if (isProductionRuntime()) {
    throw new DatabaseOperationError(
      'Refusing to write enquiries to local storage in production.',
    );
  }
  devInMemoryEnquiries.push(enquiry);
  try {
    if (!ENQUIRIES_FILE.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Invalid local storage path');
    }
    await fs.mkdir(DATA_DIR, { recursive: true });
    let existing: SavedEnquiry[] = [];
    try {
      const raw = await fs.readFile(ENQUIRIES_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }
    existing.push(enquiry);
    await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(existing, null, 2), 'utf8');
  } catch (err) {
    console.warn(
      '[dev-fallback] Local enquiry file write unavailable, kept in memory:',
      err instanceof Error ? err.message : 'unknown',
    );
  }
}

async function updateDevLocalEmailFlag(id: string, notified: boolean): Promise<void> {
  const memItem = devInMemoryEnquiries.find((item) => item.id === id);
  if (memItem) memItem.email_notified = notified;
  try {
    const raw = await fs.readFile(ENQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    const updated = parsed.map((row: SavedEnquiry) =>
      row.id === id ? { ...row, email_notified: notified } : row,
    );
    await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(updated, null, 2), 'utf8');
  } catch {
    // Safe to ignore in dev fallback
  }
}

export async function listPublishedProducts(options?: {
  category?: ProductCategory;
  featured?: boolean;
}): Promise<{ products: Product[]; source: 'supabase' | 'sample_dev' }> {
  const sb = getSupabaseConfig();

  if (!sb) {
    if (isProductionRuntime()) {
      throw new DatabaseConfigurationError(
        'Product catalogue database is not configured in production.',
      );
    }
    console.info('[dev-fallback] Serving sample products (Supabase env vars not set).');
    const filtered = sampleProducts
      .filter((p) => p.status === 'published' || p.status === 'coming_soon')
      .filter((p) => (!options?.category ? true : p.category === options.category))
      .filter((p) => (!options?.featured ? true : p.featured))
      .map((p) => ({
        ...p,
        links: p.links.filter((l) => l.is_active && isSafeHttpsUrl(l.url)),
      }))
      .sort((a, b) => a.sort_order - b.sort_order);

    return { products: filtered, source: 'sample_dev' };
  }

  try {
    const params = new URLSearchParams({
      select: '*,product_links(*)',
      status: 'in.(published,coming_soon)',
      order: 'sort_order.asc,created_at.desc',
    });
    if (options?.category) {
      params.set('category', `eq.${options.category}`);
    }
    if (options?.featured) {
      params.set('featured', 'eq.true');
    }

    const res = await fetch(`${sb.url}/rest/v1/products?${params.toString()}`, {
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
      },
    });

    if (!res.ok) {
      throw new DatabaseOperationError(
        `Supabase products query failed with status ${res.status}.`,
      );
    }

    const rows = (await res.json()) as Array<
      Product & { product_links?: Product['links'] }
    >;
    return {
      products: rows.map(normalizeProductRow),
      source: 'supabase',
    };
  } catch (err) {
    console.error(
      '[store] Supabase products fetch failed:',
      err instanceof Error ? err.message : 'unknown',
    );
    throw new DatabaseOperationError('Unable to fetch products from database.', err);
  }
}

export async function getPublishedProductBySlug(slug: string): Promise<{
  product: Product | null;
  related: Product[];
  source: 'supabase' | 'sample_dev';
}> {
  const safeSlug = slug.trim().toLowerCase();
  if (!isValidSlug(safeSlug)) {
    return { product: null, related: [], source: getSupabaseConfig() ? 'supabase' : 'sample_dev' };
  }

  const sb = getSupabaseConfig();

  if (!sb) {
    if (isProductionRuntime()) {
      throw new DatabaseConfigurationError(
        'Product catalogue database is not configured in production.',
      );
    }
    const found = sampleProducts.find(
      (p) =>
        p.slug === safeSlug && (p.status === 'published' || p.status === 'coming_soon'),
    );
    if (!found) {
      return { product: null, related: [], source: 'sample_dev' };
    }
    const related = sampleProducts
      .filter(
        (p) =>
          p.id !== found.id &&
          (p.status === 'published' || p.status === 'coming_soon') &&
          p.category === found.category,
      )
      .slice(0, 3);
    return {
      product: {
        ...found,
        links: found.links.filter((l) => l.is_active && isSafeHttpsUrl(l.url)),
      },
      related,
      source: 'sample_dev',
    };
  }

  try {
    const params = new URLSearchParams({
      select: '*,product_links(*)',
      slug: `eq.${safeSlug}`,
      status: 'in.(published,coming_soon)',
      limit: '1',
    });

    const res = await fetch(`${sb.url}/rest/v1/products?${params.toString()}`, {
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
      },
    });

    if (!res.ok) {
      throw new DatabaseOperationError(
        `Supabase product detail query failed with status ${res.status}.`,
      );
    }

    const rows = (await res.json()) as Array<
      Product & { product_links?: Product['links'] }
    >;
    if (rows.length === 0) {
      return { product: null, related: [], source: 'supabase' };
    }

    const product = normalizeProductRow(rows[0]);

    // Load up to 3 related products from the same category
    const relatedParams = new URLSearchParams({
      select: '*,product_links(*)',
      category: `eq.${product.category}`,
      id: `neq.${product.id}`,
      status: 'in.(published,coming_soon)',
      order: 'sort_order.asc,created_at.desc',
      limit: '3',
    });

    const relatedRes = await fetch(
      `${sb.url}/rest/v1/products?${relatedParams.toString()}`,
      {
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
        },
      },
    );

    const related = relatedRes.ok
      ? ((await relatedRes.json()) as Array<
          Product & { product_links?: Product['links'] }
        >).map(normalizeProductRow)
      : [];

    return { product, related, source: 'supabase' };
  } catch (err) {
    console.error(
      '[store] Supabase single product fetch failed:',
      err instanceof Error ? err.message : 'unknown',
    );
    throw new DatabaseOperationError('Unable to fetch product from database.', err);
  }
}

export async function findProductById(productId: string): Promise<Product | null> {
  const { products } = await listPublishedProducts();
  return products.find((p) => p.id === productId) || null;
}

export async function saveEnquiry(
  input: Omit<SavedEnquiry, 'id' | 'status' | 'email_notified' | 'created_at'>,
): Promise<{ enquiry: SavedEnquiry; storage: 'supabase' | 'local_dev' }> {
  const record: SavedEnquiry = {
    id: crypto.randomUUID(),
    ...input,
    status: 'new',
    email_notified: false,
    created_at: new Date().toISOString(),
  };

  const sb = getSupabaseConfig();

  if (!sb) {
    if (isProductionRuntime()) {
      throw new DatabaseConfigurationError(
        'Enquiry database is not configured in production.',
      );
    }
    console.info('[dev-fallback] Persisting enquiry locally (Supabase env vars not set).');
    await persistEnquiryDevOnly(record);
    return { enquiry: record, storage: 'local_dev' };
  }

  try {
    const res = await fetch(`${sb.url}/rest/v1/enquiries`, {
      method: 'POST',
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        id: record.id,
        enquiry_type: record.enquiry_type,
        name: record.name,
        email: record.email,
        phone: record.phone,
        business_name: record.business_name,
        product_id: record.product_id,
        product_name_snapshot: record.product_name_snapshot,
        service_type: record.service_type,
        budget: record.budget,
        message: record.message,
        status: record.status,
        email_notified: false,
      }),
    });

    if (!res.ok) {
      throw new DatabaseOperationError(
        `Supabase enquiry insert failed with status ${res.status}.`,
      );
    }

    const rows = (await res.json()) as SavedEnquiry[];
    if (!rows[0]) {
      throw new DatabaseOperationError('Supabase enquiry insert returned no row.');
    }
    return { enquiry: rows[0], storage: 'supabase' };
  } catch (err) {
    console.error(
      '[store] Supabase enquiry insert failed:',
      err instanceof Error ? err.message : 'unknown',
    );
    throw new DatabaseOperationError('Unable to save enquiry to database.', err);
  }
}

export async function markEnquiryEmailNotified(
  id: string,
  notified: boolean,
): Promise<void> {
  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const params = new URLSearchParams({ id: `eq.${id}` });
      const res = await fetch(`${sb.url}/rest/v1/enquiries?${params.toString()}`, {
        method: 'PATCH',
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email_notified: notified }),
      });
      if (!res.ok) {
        console.warn('[store] Failed to update email_notified flag:', res.status);
      }
      return;
    } catch (err) {
      console.warn(
        '[store] Error updating email_notified flag:',
        err instanceof Error ? err.message : 'unknown',
      );
      return;
    }
  }
  if (!isProductionRuntime()) {
    await updateDevLocalEmailFlag(id, notified);
  }
}
