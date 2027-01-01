import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response } from 'express';

const OWNER_EMAIL = 'pravinpoco@gmail.com';
const FIREBASE_PROJECT_ID = (() => {
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
      if (parsed.projectId) return parsed.projectId;
    }
  } catch {
    // Fall back safely
  }
  return '';
})();

const UPLOAD_DIR = path.resolve(process.cwd(), 'data', 'uploads');
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const SAFE_FILENAME_RE = /^[a-zA-Z0-9_-]{8,100}\.(png|jpg|webp|gif)$/;

const CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getGoogleCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.certs;
  }
  const res = await fetch(CERTS_URL);
  if (!res.ok) {
    throw new Error('Unable to fetch authentication signing keys.');
  }
  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = {
    certs,
    expiresAt: now + Math.max(60, ttlSeconds) * 1000,
  };
  return certs;
}

function base64UrlToBuffer(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4;
  return Buffer.from(pad ? normalized + '='.repeat(4 - pad) : normalized, 'base64');
}

interface VerifiedOwnerClaims {
  email: string;
  uid: string;
}

/**
 * Cryptographically verifies a Firebase ID token (RS256 against Google's official X.509 certs)
 * without requiring Firebase Admin SDK IAM credentials.
 */
export async function verifyOwnerRequest(req: Request): Promise<VerifiedOwnerClaims | null> {
  if (!FIREBASE_PROJECT_ID) return null;
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const [headerB64, payloadB64, signatureB64] = parts;
    const header = JSON.parse(base64UrlToBuffer(headerB64).toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    if (header.alg !== 'RS256' || !header.kid) return null;

    const certs = await getGoogleCerts();
    const cert = certs[header.kid];
    if (!cert) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();

    const validSig = verifier.verify(cert, base64UrlToBuffer(signatureB64));
    if (!validSig) return null;

    const payload = JSON.parse(base64UrlToBuffer(payloadB64).toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email?: string;
      email_verified?: boolean;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.aud !== FIREBASE_PROJECT_ID) return null;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return null;
    if (!payload.sub || typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) return null;
    if (!payload.email || payload.email.toLowerCase() !== OWNER_EMAIL.toLowerCase()) return null;
    if (payload.email_verified !== true) return null;

    return { email: payload.email, uid: payload.sub };
  } catch {
    return null;
  }
}

interface DetectedImage {
  ext: 'png' | 'jpg' | 'webp' | 'gif';
  mime: string;
}

/** Validates actual binary file signature (magic bytes); blocks SVG, HTML, JS, and spoofing. */
function detectImageType(buf: Buffer): DetectedImage | null {
  if (buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // GIF: GIF87a / GIF89a
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return { ext: 'gif', mime: 'image/gif' };
  }

  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }

  return null;
}

function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

export async function handleUploadImage(req: Request, res: Response): Promise<void> {
  const owner = await verifyOwnerRequest(req);
  if (!owner) {
    res.status(401).json({ error: 'Owner authentication required to upload images.' });
    return;
  }

  const body = req.body;
  if (!Buffer.isBuffer(body) || body.length === 0) {
    res.status(400).json({ error: 'No image data received.' });
    return;
  }

  if (body.length > MAX_UPLOAD_BYTES) {
    res.status(413).json({ error: 'Image must be 5 MB or smaller.' });
    return;
  }

  const detected = detectImageType(body);
  if (!detected) {
    res.status(400).json({
      error: 'Unsupported file format. Please upload a PNG, JPG, WebP, or GIF image.',
    });
    return;
  }

  ensureUploadDir();
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 12)}.${detected.ext}`;
  const targetPath = path.resolve(UPLOAD_DIR, filename);

  // Defense-in-depth path confinement check
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }

  fs.writeFileSync(targetPath, body);
  res.status(201).json({
    ok: true,
    filename,
    url: `/uploads/${filename}`,
    size: body.length,
    mime: detected.mime,
  });
}

export async function handleListUploads(req: Request, res: Response): Promise<void> {
  const owner = await verifyOwnerRequest(req);
  if (!owner) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }

  ensureUploadDir();
  const entries = fs
    .readdirSync(UPLOAD_DIR)
    .filter((name) => SAFE_FILENAME_RE.test(name))
    .map((name) => {
      const stats = fs.statSync(path.join(UPLOAD_DIR, name));
      return {
        filename: name,
        url: `/uploads/${name}`,
        size: stats.size,
        uploadedAt: stats.mtimeMs,
      };
    })
    .sort((a, b) => b.uploadedAt - a.uploadedAt);

  res.json({ uploads: entries });
}

export async function handleDeleteUpload(req: Request, res: Response): Promise<void> {
  const owner = await verifyOwnerRequest(req);
  if (!owner) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }

  const filename = req.params.filename || '';
  if (!SAFE_FILENAME_RE.test(filename)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }

  const targetPath = path.resolve(UPLOAD_DIR, filename);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(targetPath)) {
    res.status(404).json({ error: 'Image not found.' });
    return;
  }

  fs.unlinkSync(targetPath);
  res.json({ ok: true });
}

export function handleServeUpload(req: Request, res: Response): void {
  const filename = req.params.filename || '';
  if (!SAFE_FILENAME_RE.test(filename)) {
    res.status(404).end();
    return;
  }

  const targetPath = path.resolve(UPLOAD_DIR, filename);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(targetPath)) {
    res.status(404).end();
    return;
  }

  const ext = path.extname(filename).toLowerCase();
  const mime =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
        ? 'image/webp'
        : ext === '.gif'
          ? 'image/gif'
          : 'image/jpeg';

  res.setHeader('Content-Type', mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(targetPath);
}

// -----------------------------------------------------------------------------
// Owner-authenticated Mobile App Package Uploads (.apk / .ipa)
// Stored in isolated data/uploads/apps/ directory and served strictly as downloads
// -----------------------------------------------------------------------------
const APP_UPLOAD_DIR = path.resolve(UPLOAD_DIR, 'apps');
const MAX_APP_UPLOAD_BYTES = 150 * 1024 * 1024; // 150 MB
const SAFE_APP_FILENAME_RE = /^[a-zA-Z0-9_-]{8,100}\.(apk|ipa)$/;

function ensureAppUploadDir(): void {
  if (!fs.existsSync(APP_UPLOAD_DIR)) {
    fs.mkdirSync(APP_UPLOAD_DIR, { recursive: true });
  }
}

/** Both Android APK and iOS IPA packages are ZIP archives starting with PK\x03\x04. */
function isZipArchive(buf: Buffer): boolean {
  return (
    buf.length >= 4 &&
    buf[0] === 0x50 &&
    buf[1] === 0x4b &&
    ((buf[2] === 0x03 && buf[3] === 0x04) || (buf[2] === 0x05 && buf[3] === 0x06))
  );
}

function sanitizeDownloadBaseName(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export async function handleUploadAppFile(req: Request, res: Response): Promise<void> {
  const owner = await verifyOwnerRequest(req);
  if (!owner) {
    res.status(401).json({ error: 'Owner authentication required to upload app files.' });
    return;
  }

  const rawNameHeader = String(req.headers['x-file-name'] || '').trim();
  const decodedName = (() => {
    try {
      return decodeURIComponent(rawNameHeader);
    } catch {
      return rawNameHeader;
    }
  })();

  const extMatch = decodedName.toLowerCase().match(/\.(apk|ipa)$/);
  const ext = extMatch ? (extMatch[1] as 'apk' | 'ipa') : null;
  if (!ext) {
    res.status(400).json({ error: 'Only .apk (Android) or .ipa (iOS) app packages are allowed.' });
    return;
  }

  const body = req.body;
  if (!Buffer.isBuffer(body) || body.length === 0) {
    res.status(400).json({ error: 'No app file data received.' });
    return;
  }

  if (body.length > MAX_APP_UPLOAD_BYTES) {
    res.status(413).json({ error: 'App package must be 150 MB or smaller.' });
    return;
  }

  if (!isZipArchive(body)) {
    res.status(400).json({
      error: `This file does not look like a valid .${ext} archive. Please upload a signed .${ext} package.`,
    });
    return;
  }

  ensureAppUploadDir();
  const rawBase = path.basename(decodedName, path.extname(decodedName));
  const cleanPrefix = sanitizeDownloadBaseName(rawBase).slice(0, 28) || 'curve-app';
  const filename = `${cleanPrefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const targetPath = path.resolve(APP_UPLOAD_DIR, filename);

  if (!targetPath.startsWith(APP_UPLOAD_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }

  fs.writeFileSync(targetPath, body);
  res.status(201).json({
    ok: true,
    filename,
    url: `/uploads/apps/${filename}`,
    size: body.length,
    ext,
    originalName: `${cleanPrefix}.${ext}`,
  });
}

export async function handleListAppUploads(req: Request, res: Response): Promise<void> {
  const owner = await verifyOwnerRequest(req);
  if (!owner) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }

  ensureAppUploadDir();
  const entries = fs
    .readdirSync(APP_UPLOAD_DIR)
    .filter((name) => SAFE_APP_FILENAME_RE.test(name))
    .map((name) => {
      const stats = fs.statSync(path.join(APP_UPLOAD_DIR, name));
      return {
        filename: name,
        url: `/uploads/apps/${name}`,
        size: stats.size,
        ext: path.extname(name).slice(1).toLowerCase(),
        uploadedAt: stats.mtimeMs,
      };
    })
    .sort((a, b) => b.uploadedAt - a.uploadedAt);

  res.json({ uploads: entries });
}

export async function handleDeleteAppUpload(req: Request, res: Response): Promise<void> {
  const owner = await verifyOwnerRequest(req);
  if (!owner) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }

  const filename = req.params.filename || '';
  if (!SAFE_APP_FILENAME_RE.test(filename)) {
    res.status(400).json({ error: 'Invalid app filename.' });
    return;
  }

  const targetPath = path.resolve(APP_UPLOAD_DIR, filename);
  if (!targetPath.startsWith(APP_UPLOAD_DIR + path.sep) || !fs.existsSync(targetPath)) {
    res.status(404).json({ error: 'App file not found.' });
    return;
  }

  fs.unlinkSync(targetPath);
  res.json({ ok: true });
}

export function handleServeAppUpload(req: Request, res: Response): void {
  const filename = req.params.filename || '';
  if (!SAFE_APP_FILENAME_RE.test(filename)) {
    res.status(404).end();
    return;
  }

  const targetPath = path.resolve(APP_UPLOAD_DIR, filename);
  if (!targetPath.startsWith(APP_UPLOAD_DIR + path.sep) || !fs.existsSync(targetPath)) {
    res.status(404).end();
    return;
  }

  const ext = path.extname(filename).toLowerCase();
  const mime =
    ext === '.apk' ? 'application/vnd.android.package-archive' : 'application/octet-stream';

  res.setHeader('Content-Type', mime);
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(targetPath);
}
