-- Curve Studio — DEVELOPMENT SAMPLE SEED DATA
-- Do NOT run this directly in production as real products.
-- Placeholder destination URLs have been intentionally omitted so no sample entry
-- pretends to link to a verified live listing.

insert into public.products (
  id, name, slug, category, short_description, description,
  price, currency, status, featured, is_sample, image_url, gallery_urls,
  features, specs, availability_note, android_status, ios_status, sort_order
)
values
  (
    '10000000-0000-4000-8000-000000000001',
    'Monolith Studio',
    'monolith-studio',
    'websites',
    'Minimal business website starter crafted for consultancies, studios, and independent practices.',
    'Development sample entry illustrating a multi-page studio website with service overviews and structured enquiry flows. Replace with a verified listing before launch.',
    14900, 'INR', 'coming_soon', true, true,
    null, '{}',
    array['Responsive across mobile, tablet, and desktop', 'Structured service and portfolio sections', 'Validated contact and enquiry form', 'Accessible typography and contrast'],
    '[{"label":"Format","value":"Custom-configured web build"},{"label":"Record type","value":"Development sample"}]'::jsonb,
    'Development sample listing. Live preview URL pending publication.',
    null, null, 1
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'Cadence Focus',
    'cadence-focus',
    'mobile-apps',
    'Minimal daily rhythm and task companion designed for calm, distraction-free planning.',
    'Development sample entry illustrating platform-aware distribution once Google Play and App Store URLs are verified.',
    null, 'INR', 'coming_soon', true, true,
    null, '{}',
    array['Offline-first daily task timeline', 'Low-distraction dark interface', 'Quick morning and evening check-ins'],
    '[{"label":"Android","value":"Coming soon"},{"label":"iOS","value":"Coming soon"}]'::jsonb,
    'Development sample listing. Store URLs pending publication.',
    'coming_soon', 'coming_soon', 2
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'Systems of Calm Design',
    'systems-of-calm-design',
    'books',
    'An introductory handbook on grids, whitespace, typography, and restraint in digital product design.',
    'Development sample entry illustrating dual-edition distribution across Creatly (digital) and Amazon (physical).',
    499, 'INR', 'coming_soon', true, true,
    null, '{}',
    array['Structured chapters on layout rhythm', 'Practical typography and spacing diagrams'],
    '[{"label":"Digital edition","value":"Creatly (link pending)"},{"label":"Physical edition","value":"Amazon (link pending)"}]'::jsonb,
    'Development sample listing. External marketplace URLs pending verification.',
    null, null, 3
  )
on conflict (slug) do nothing;

-- Example template for adding VERIFIED product links once real URLs exist:
-- insert into public.product_links (product_id, action_type, label, url, platform, is_active)
-- values
--   ('<product-uuid>', 'live_demo', 'View Live Website', 'https://your-verified-demo-domain.com', 'web', true),
--   ('<product-uuid>', 'android_download', 'Get it on Google Play', 'https://play.google.com/store/apps/details?id=YOUR_PACKAGE', 'android', true),
--   ('<product-uuid>', 'ios_download', 'Download on App Store', 'https://apps.apple.com/app/idYOUR_APP_ID', 'ios', true),
--   ('<product-uuid>', 'digital_edition', 'Digital Edition — Creatly', 'https://your-verified-creatly-product-url', 'creatly', true),
--   ('<product-uuid>', 'physical_edition', 'Physical Edition — Amazon', 'https://your-verified-amazon-product-url', 'amazon', true);
