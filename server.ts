import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import type { ProductCategory } from './src/types/studio.ts';
import {
  getResendConfigStatus,
  sendEnquiryNotification,
  sendTestEnquiryEmail,
} from './server/mailer.ts';
import { checkPersistentRateLimit } from './server/rateLimit.ts';
import {
  DatabaseConfigurationError,
  DatabaseOperationError,
  findProductById,
  getPublishedProductBySlug,
  isProductionRuntime,
  listPublishedProducts,
  markEnquiryEmailNotified,
  saveEnquiry,
} from './server/store.ts';
import {
  handleDeleteAppUpload,
  handleDeleteUpload,
  handleListAppUploads,
  handleListUploads,
  handleServeAppUpload,
  handleServeUpload,
  handleUploadAppFile,
  handleUploadImage,
  verifyOwnerRequest,
} from './server/uploads.ts';
import { validateEnquiryPayload } from './server/validation.ts';

const VALID_CATEGORIES = new Set<ProductCategory>([
  'websites',
  'mobile-apps',
  'books',
  'printables',
]);

function escapeAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function getSiteOrigin(): string {
  return (
    process.env.APP_URL?.trim() ||
    process.env.VITE_SITE_URL?.trim() ||
    'https://curvestudio.in'
  ).replace(/\/+$/, '');
}

function getStaticRouteMeta(pathname: string): { title: string; description: string } {
  switch (pathname) {
    case '/products':
      return {
        title: 'Digital Products — Curve Studio',
        description:
          'Explore ready-made business websites, mobile applications, books, and printable planning kits from Curve Studio.',
      };
    case '/work':
      return {
        title: 'Our Work — Curve Studio',
        description:
          'Selected brand identities, packaging campaigns, editorial visuals, and digital websites crafted by Curve Studio.',
      };
    case '/services':
      return {
        title: 'Creative Services — Curve Studio',
        description:
          'Branding, website design and development, mobile app design, social media creatives, print, and book design services.',
      };
    case '/about':
      return {
        title: 'About — Curve Studio',
        description:
          "Learn about Curve Studio's story, vision, mission, capabilities, and creative approach.",
      };
    case '/contact':
      return {
        title: 'Contact — Curve Studio',
        description:
          'Start a project conversation with Curve Studio for branding, websites, mobile apps, social creatives, print, or book design.',
      };
    case '/privacy':
      return {
        title: 'Privacy Policy — Curve Studio',
        description:
          'How Curve Studio handles contact and product enquiry submissions, external platform links, and visitor privacy.',
      };
    default:
      return {
        title: 'Curve Studio — Ideas into products. Design into experiences.',
        description:
          'Curve Studio is a digital creative studio and digital products platform crafting brands, websites, mobile apps, books, and printables.',
      };
  }
}

function injectRouteMeta(
  html: string,
  meta: { title: string; description: string; canonicalUrl: string },
): string {
  const t = escapeAttr(meta.title);
  const d = escapeAttr(meta.description);
  const u = escapeAttr(meta.canonicalUrl);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${t}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${d}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${u}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${t}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${d}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${u}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${t}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${d}" />`,
    );
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Owner-authenticated direct mobile app package uploads (.apk / .ipa, max 150MB)
  app.post(
    '/api/uploads/apps',
    express.raw({
      type: [
        'application/vnd.android.package-archive',
        'application/octet-stream',
        'application/x-ios-app',
        'application/zip',
      ],
      limit: '150mb',
    }),
    handleUploadAppFile,
  );
  app.get('/api/uploads/apps', handleListAppUploads);
  app.delete('/api/uploads/apps/:filename', handleDeleteAppUpload);
  app.get('/uploads/apps/:filename', handleServeAppUpload);

  // Owner-authenticated direct image uploads (strict 5MB binary limit + magic-byte validation)
  app.post(
    '/api/uploads',
    express.raw({
      type: ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/octet-stream'],
      limit: '5mb',
    }),
    handleUploadImage,
  );
  app.get('/api/uploads', handleListUploads);
  app.delete('/api/uploads/:filename', handleDeleteUpload);
  app.get('/uploads/:filename', handleServeUpload);

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Owner-only Resend email configuration status & test send
  const testEmailCooldownByUid = new Map<string, number>();

  app.get('/api/admin/email-status', async (req, res) => {
    const owner = await verifyOwnerRequest(req);
    if (!owner) {
      res.status(401).json({ error: 'Owner authentication required.' });
      return;
    }
    res.json(getResendConfigStatus());
  });

  app.post('/api/admin/email-test', async (req, res) => {
    const owner = await verifyOwnerRequest(req);
    if (!owner) {
      res.status(401).json({ error: 'Owner authentication required.' });
      return;
    }

    if (!getResendConfigStatus().configured) {
      res.status(503).json({
        ok: false,
        reason: 'not_configured',
        error: 'RESEND_API_KEY is not configured in Settings → Secrets yet.',
      });
      return;
    }

    const now = Date.now();
    const lastSentAt = testEmailCooldownByUid.get(owner.uid) || 0;
    if (now - lastSentAt < 15_000) {
      const waitSec = Math.ceil((15_000 - (now - lastSentAt)) / 1000);
      res.status(429).json({
        ok: false,
        error: `Please wait ${waitSec}s before sending another test email.`,
      });
      return;
    }

    testEmailCooldownByUid.set(owner.uid, now);
    const result = await sendTestEnquiryEmail(owner.email);
    if (!result.sent) {
      res.status(result.reason === 'not_configured' ? 503 : 502).json({
        ok: false,
        recipient: result.recipient,
        reason: result.reason,
        error: result.errorMessage || 'Unable to send test email.',
      });
      return;
    }

    res.json({
      ok: true,
      recipient: result.recipient,
      messageId: result.messageId,
      message: `Test email sent to ${result.recipient}.`,
    });
  });

  app.get('/robots.txt', (_req, res) => {
    const origin = getSiteOrigin();
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n\nSitemap: ${origin}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', async (_req, res) => {
    const origin = getSiteOrigin();
    const staticPaths = ['/', '/products', '/work', '/services', '/about', '/contact', '/privacy'];
    const entries = staticPaths.map((p) => `${origin}${p}`);

    try {
      const { products } = await listPublishedProducts();
      for (const product of products) {
        if (!product.is_sample) {
          entries.push(`${origin}/products/${product.slug}`);
        }
      }
    } catch {
      // Serve core static routes even if DB is temporarily unreachable
    }

    const body = entries
      .map((loc) => `  <url>\n    <loc>${escapeXml(loc)}</loc>\n  </url>`)
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
      );
  });

  app.get('/api/products', async (req, res) => {
    try {
      const categoryRaw =
        typeof req.query.category === 'string' ? req.query.category.trim() : '';
      const category = VALID_CATEGORIES.has(categoryRaw as ProductCategory)
        ? (categoryRaw as ProductCategory)
        : undefined;
      const featured = req.query.featured === 'true';

      const result = await listPublishedProducts({ category, featured });
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseConfigurationError) {
        res.status(503).json({
          error: 'The product catalogue is temporarily unavailable (database not configured).',
        });
        return;
      }
      console.error('[api/products] error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Unable to load products right now.' });
    }
  });

  app.get('/api/products/:slug', async (req, res) => {
    try {
      const result = await getPublishedProductBySlug(req.params.slug);
      if (!result.product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseConfigurationError) {
        res.status(503).json({
          error: 'The product catalogue is temporarily unavailable (database not configured).',
        });
        return;
      }
      console.error(
        '[api/products/:slug] error:',
        err instanceof Error ? err.message : 'unknown',
      );
      res.status(500).json({ error: 'Unable to load product details right now.' });
    }
  });

  app.post('/api/enquiries', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const allowed = await checkPersistentRateLimit(`enquiries:${clientIp}`);
    if (!allowed) {
      res.status(429).json({
        error:
          'Too many enquiries submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const validation = validateEnquiryPayload(req.body);
    if (validation.isSpam) {
      res.status(200).json({
        ok: true,
        message: 'Thank you. Your enquiry has been received.',
      });
      return;
    }

    if (!validation.valid || !validation.sanitized) {
      res.status(400).json({
        error: 'Please review the highlighted fields and try again.',
        fields: validation.errors,
      });
      return;
    }

    const data = validation.sanitized;

    try {
      let productNameSnapshot: string | null = null;
      if (data.enquiry_type === 'website_purchase') {
        if (!data.product_id) {
          res.status(400).json({
            error: 'Website product reference is missing.',
            fields: { product_id: 'Please select a website product.' },
          });
          return;
        }
        const product = await findProductById(data.product_id);
        if (!product || product.category !== 'websites') {
          res.status(400).json({
            error: 'The selected website product could not be found.',
            fields: { product_id: 'Selected product is unavailable.' },
          });
          return;
        }
        productNameSnapshot = product.name;
      }

      // 1. Always persist enquiry BEFORE attempting email notification
      const { enquiry: saved } = await saveEnquiry({
        enquiry_type: data.enquiry_type,
        name: data.name,
        email: data.email,
        phone: data.phone,
        business_name: data.business_name,
        product_id: data.product_id,
        product_name_snapshot: productNameSnapshot,
        service_type: data.service_type,
        budget: data.budget,
        message: data.message,
      });

      // 2. Attempt email delivery; only mark email_notified when actually sent
      const emailResult = await sendEnquiryNotification(saved);
      if (emailResult.sent) {
        await markEnquiryEmailNotified(saved.id, true);
      }

      res.status(201).json({
        ok: true,
        id: saved.id,
        emailNotified: emailResult.sent,
        message:
          data.enquiry_type === 'website_purchase'
            ? `Thank you, ${saved.name}. Your enquiry for ${productNameSnapshot} has been saved and our studio will reply shortly.`
            : `Thank you, ${saved.name}. Your project enquiry has been saved and our team will get back to you soon.`,
      });
    } catch (err) {
      if (err instanceof DatabaseConfigurationError) {
        res.status(503).json({
          error:
            'Enquiry submissions are temporarily unavailable while the database is being configured.',
        });
        return;
      }
      if (err instanceof DatabaseOperationError) {
        res.status(500).json({
          error:
            'We could not save your enquiry right now. Please try again in a few moments.',
        });
        return;
      }
      console.error('[api/enquiries] error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({
        error: 'We could not save your enquiry right now. Please try again.',
      });
    }
  });

  // Never serve private customer enquiries over public endpoints
  app.get('/api/enquiries', (_req, res) => {
    res.status(403).json({ error: 'Access denied.' });
  });

  const isProd = isProductionRuntime();
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    const indexHtmlPath = path.resolve(distDir, 'index.html');
    const indexTemplate = fs.existsSync(indexHtmlPath)
      ? fs.readFileSync(indexHtmlPath, 'utf8')
      : '';

    app.use(express.static(distDir, { index: false }));

    app.get('*', async (req, res) => {
      const reqPath = req.path !== '/' ? req.path.replace(/\/+$/, '') : '/';
      const origin = getSiteOrigin();
      let meta = getStaticRouteMeta(reqPath);

      if (reqPath.startsWith('/products/')) {
        const slug = reqPath.slice('/products/'.length);
        if (slug && !slug.includes('/')) {
          try {
            const { product } = await getPublishedProductBySlug(slug);
            if (product) {
              meta = {
                title: `${product.name} — Curve Studio`,
                description: product.short_description,
              };
            }
          } catch {
            // Fall back to default metadata safely
          }
        }
      }

      if (indexTemplate) {
        const html = injectRouteMeta(indexTemplate, {
          ...meta,
          canonicalUrl: `${origin}${reqPath}`,
        });
        res.status(200).type('html').send(html);
        return;
      }

      res.sendFile(indexHtmlPath);
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(
      `Curve Studio server listening on http://0.0.0.0:${port} (${isProd ? 'production' : 'development'})`,
    );
  });
}

createApp();
