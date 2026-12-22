# Curve Studio — Setup, Migration & Deployment Guide

## 1. Environment Variables

Copy `.env.example` to `.env` and fill in your real values:

```bash
cp .env.example .env
```

### Server-side secrets (never prefix with `VITE_`)
- `SUPABASE_URL` — Your Supabase project URL (**required in production**).
- `SUPABASE_SERVICE_ROLE_KEY` — Service role key used exclusively by Express (`server/store.ts` and `server/rateLimit.ts`). Never expose to the browser.
- `RATE_LIMIT_SALT` — Random secret string used to hash client IPs inside `public.rate_limit_events`.
- `RESEND_API_KEY` — Resend API key for enquiry notification emails.
- `RESEND_FROM_EMAIL` — Verified sender address (e.g. `Curve Studio <noreply@curvestudio.in>`).
- `ENQUIRY_NOTIFICATION_EMAIL` — Destination inbox for incoming studio enquiries.
- `APP_URL` — Canonical deployment URL used for `/sitemap.xml`, `/robots.txt`, and server-injected HTML meta tags.

### Public client configuration (optional)
- `VITE_SITE_URL` — Public site URL (`https://curvestudio.in`).
- `VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE`, `VITE_CONTACT_WHATSAPP` — Only displayed as clickable contact links when genuinely configured.
- `VITE_SOCIAL_INSTAGRAM`, `VITE_SOCIAL_LINKEDIN`, `VITE_SOCIAL_X` — Full `https://` profile URLs; hidden until configured.

## 2. Database Migrations (Supabase PostgreSQL)

### New database
Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.

### Existing database (non-destructive upgrade)
Run `supabase/migrations/002_schema_alignment_and_rate_limits.sql`. This safely:
- Changes `products.specs` default from `'{}'::jsonb` to `'[]'::jsonb` and converts legacy non-array values.
- Adds `availability_note`, `android_status`, and `ios_status` columns.
- Aligns `enquiries.service_type` length check to `<= 120` characters (matching `server/validation.ts`).
- Creates `public.rate_limit_events` with RLS locked down for persistent cross-instance rate limiting.
- Applies explicit `REVOKE`/`GRANT` permissions alongside RLS policies.

### Sample data (development only)
`supabase/seed.sql` contains clearly labelled `is_sample = true` records with no fake external URLs. Replace them with real published products and verified `https://` links before going live.

## 3. Supabase Storage

Create a bucket named `product-images`:
- Public read: enabled (catalogue mockups only).
- Write/delete: restricted to `service_role` or a future authenticated admin role.
- Save each asset's `https://` URL in `public.products.image_url`.

## 4. Development vs Production Behaviour

- **Development (`NODE_ENV !== 'production'`)**: If Supabase env vars are missing, `server/store.ts` serves development sample listings (`source: "sample_dev"`) and saves enquiries locally in `data/enquiries.json` with clear console logs.
- **Production (`NODE_ENV === 'production'`)**: Supabase is strictly required. Local JSON storage and sample catalogue fallbacks are disabled. Missing or failing database calls return HTTP `503` / `500` so no enquiry is falsely marked saved and no sample data appears as live listings.

## 5. Deployment (Persistent Node.js / Express Hosting)

Because Curve Studio runs an **Express.js backend** (`server.ts`) alongside the compiled Vite frontend (`dist/`), deploy to a platform that supports persistent Node.js servers—such as **Google Cloud Run**, **Render**, **Railway**, **Fly.io**, or a VPS with Node.js 22+.

> **Important:** A static-only Vercel deployment will **not** run `server.ts` unchanged. If deploying to Vercel later, `/api/*` handlers would need to be adapted to Serverless Functions or hosted separately.

Build and start commands:
```bash
npm run build
NODE_ENV=production npm start
```

## 6. SEO Strategy for React + Vite

Curve Studio retains React + Vite for clean simplicity while mitigating core SPA SEO limits:
- `server.ts` dynamically injects route-specific `<title>`, `<meta name="description">`, `<link rel="canonical">`, and Open Graph / Twitter tags on initial HTML responses in production (including live product slugs from Supabase).
- `server.ts` serves a live `/sitemap.xml` combining core pages with published non-sample products, plus `/robots.txt`.
- Client navigation updates metadata dynamically via `src/components/Seo.tsx` and attaches `Organization` / `Product` JSON-LD without fabricated ratings or reviews.
- If advanced crawler rendering or large-scale content publishing is needed later, add build-time prerendering (`vite-plugin-ssg` / Playwright prerender script) rather than migrating frameworks immediately.
