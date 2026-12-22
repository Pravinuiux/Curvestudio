import type { Product } from '../types/studio.ts';

/**
 * DEVELOPMENT-ONLY Sample Digital Products Catalogue
 * --------------------------------------------------
 * Every record here is explicitly marked `is_sample: true` with NO placeholder
 * external destination URLs (`links: []`).
 *
 * Production builds NEVER fall back to this file — live products must come
 * from Supabase PostgreSQL (see supabase/migrations/).
 */
export const sampleProducts: Product[] = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    name: 'Monolith Studio',
    slug: 'monolith-studio',
    category: 'websites',
    short_description:
      'Minimal business website starter crafted for consultancies, studios, and independent practices.',
    description:
      'Development sample entry illustrating a multi-page studio website product with service overviews, structured showcase sections, and a validated enquiry flow. Live preview URL and commercial terms will appear once published in Supabase.',
    price: 14900,
    currency: 'INR',
    status: 'published',
    featured: true,
    is_sample: true,
    image_url: '/src/assets/images/product_website_template_1797932038089.jpg',
    gallery_urls: [],
    features: [
      'Responsive layouts across mobile, tablet, and desktop viewports',
      'Structured homepage, services, about, and contact page templates',
      'Validated enquiry form connected to server-side persistence',
      'Accessible typography, contrast discipline, and semantic HTML',
    ],
    specs: [
      { label: 'Format', value: 'Custom-configured web build' },
      { label: 'Ideal for', value: 'Studios, consultancies, agencies' },
      { label: 'Customisation', value: 'Brand colors, copy, and pages on request' },
      { label: 'Delivery', value: 'Direct handover after enquiry' },
    ],
    android_status: null,
    ios_status: null,
    availability_note:
      'Development sample listing. Live website URL pending verified product publication.',
    links: [],
    sort_order: 1,
    created_at: '2026-01-10T09:00:00Z',
    updated_at: '2026-01-10T09:00:00Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    name: 'Atelier Catalogue',
    slug: 'atelier-catalogue',
    category: 'websites',
    short_description:
      'Editorial product showcase website built for makers, publishers, and independent brands.',
    description:
      'Development sample entry illustrating a calm product catalogue website centered on visual previews, clear specifications, and external platform links without internal checkout bloat. Live preview URL pending verified publication.',
    price: 18500,
    currency: 'INR',
    status: 'published',
    featured: true,
    is_sample: true,
    image_url: '/src/assets/images/product_website_commerce_1797932038735.jpg',
    gallery_urls: [],
    features: [
      'Filterable product catalogue grid with clean category navigation',
      'Individual product detail pages with specs and feature lists',
      'External link support for marketplaces and app stores',
      'Enquiry modal pre-linked to each website listing',
    ],
    specs: [
      { label: 'Format', value: 'Responsive web catalogue' },
      { label: 'Ideal for', value: 'Makers, publishers, digital creators' },
      { label: 'Fulfilment', value: 'External links & direct enquiry' },
      { label: 'Delivery', value: 'Direct handover after enquiry' },
    ],
    android_status: null,
    ios_status: null,
    availability_note:
      'Development sample listing. Live website URL pending verified product publication.',
    links: [],
    sort_order: 2,
    created_at: '2026-01-12T09:00:00Z',
    updated_at: '2026-01-12T09:00:00Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    name: 'Cadence Focus',
    slug: 'cadence-focus',
    category: 'mobile-apps',
    short_description:
      'Minimal daily rhythm and task companion designed for calm, distraction-free planning.',
    description:
      'Development sample entry illustrating platform-aware mobile app distribution. Real Google Play and Apple App Store links will appear once published and verified.',
    price: null,
    currency: 'INR',
    status: 'coming_soon',
    featured: true,
    is_sample: true,
    image_url: '/src/assets/images/product_mobile_app_1797932040338.jpg',
    gallery_urls: [],
    features: [
      'Clean daily priority view designed for one-handed use',
      'Offline-ready local storage with instant task capture',
      'Quiet morning and evening review prompts',
      'High-contrast typography for comfortable reading',
    ],
    specs: [
      { label: 'Android', value: 'Coming soon' },
      { label: 'iOS', value: 'Coming soon' },
      { label: 'Pricing', value: 'Free download' },
      { label: 'Category', value: 'Productivity' },
    ],
    android_status: 'coming_soon',
    ios_status: 'coming_soon',
    availability_note:
      'Development sample listing. Store URLs are intentionally left blank until published.',
    links: [],
    sort_order: 3,
    created_at: '2026-01-14T09:00:00Z',
    updated_at: '2026-01-14T09:00:00Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    name: 'Systems of Calm Design',
    slug: 'systems-of-calm-design',
    category: 'books',
    short_description:
      'An introductory handbook on grids, whitespace, typography, and restraint in digital design.',
    description:
      'Development sample entry demonstrating dual-edition book distribution across Creatly (digital edition) and Amazon (physical edition). External purchase links are omitted until exact product listings exist.',
    price: 499,
    currency: 'INR',
    status: 'coming_soon',
    featured: true,
    is_sample: true,
    image_url: '/src/assets/images/product_book_edition_1797932040419.jpg',
    gallery_urls: [],
    features: [
      'Structured visual principles on grid systems and spacing rhythm',
      'Practical typography pairings and contrast examples',
      'Digital edition prepared for tablet, laptop, and desktop reading',
      'Physical print edition prepared for desk reference',
    ],
    specs: [
      { label: 'Digital edition', value: 'Creatly (link pending)' },
      { label: 'Physical edition', value: 'Amazon (link pending)' },
      { label: 'Language', value: 'English' },
      { label: 'Record type', value: 'Development sample' },
    ],
    android_status: null,
    ios_status: null,
    availability_note:
      'Development sample listing. Creatly and Amazon links will appear once verified.',
    links: [],
    sort_order: 4,
    created_at: '2026-01-16T09:00:00Z',
    updated_at: '2026-01-16T09:00:00Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000005',
    name: 'Quarterly Clarity Planner',
    slug: 'quarterly-clarity-planner',
    category: 'printables',
    short_description:
      'Printable A4 and US Letter planning kit for quarterly goals, weekly reviews, and daily notes.',
    description:
      'Development sample entry illustrating printable stationery distribution via Creatly. Exact Creatly download URL is omitted until verified.',
    price: 299,
    currency: 'INR',
    status: 'coming_soon',
    featured: true,
    is_sample: true,
    image_url: '/src/assets/images/product_printables_kit_1797932041144.jpg',
    gallery_urls: [],
    features: [
      'Includes both A4 and US Letter print-ready PDF sizes',
      'Clean monochrome design for economical home or office printing',
      'Structured weekly priority, habit, and reflection spreads',
      'Undated layouts so you can print and start any week',
    ],
    specs: [
      { label: 'File format', value: 'Print-ready PDF (A4 & Letter)' },
      { label: 'Distribution', value: 'Creatly (link pending)' },
      { label: 'Style', value: 'Minimal monochrome grid' },
      { label: 'Record type', value: 'Development sample' },
    ],
    android_status: null,
    ios_status: null,
    availability_note:
      'Development sample listing. Exact Creatly listing URL will appear once verified.',
    links: [],
    sort_order: 5,
    created_at: '2026-01-18T09:00:00Z',
    updated_at: '2026-01-18T09:00:00Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000006',
    name: 'Noteleaf Field',
    slug: 'noteleaf-field',
    category: 'mobile-apps',
    short_description:
      'Lightweight pocket notebook app for quick sketches, structured memos, and clean tagging.',
    description:
      'Development sample entry illustrating a dual-platform mobile application listing. Real Google Play and App Store URLs are omitted until verified.',
    price: null,
    currency: 'INR',
    status: 'coming_soon',
    featured: false,
    is_sample: true,
    image_url: null,
    gallery_urls: [],
    preview_variant: 'mobile-notes',
    features: [
      'Instant capture screen that opens straight to a blank note',
      'Clean typography optimized for long-form mobile reading',
      'Simple export to plain text and Markdown files',
      'Works smoothly without constant network connectivity',
    ],
    specs: [
      { label: 'Android', value: 'Coming soon' },
      { label: 'iOS', value: 'Unavailable' },
      { label: 'Pricing', value: 'Free download' },
      { label: 'Category', value: 'Utilities & Notes' },
    ],
    android_status: 'coming_soon',
    ios_status: 'unavailable',
    availability_note:
      'Development sample listing. Store URLs will be added once published.',
    links: [],
    sort_order: 6,
    created_at: '2026-01-20T09:00:00Z',
    updated_at: '2026-01-20T09:00:00Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000007',
    name: 'Design Sprint Worksheet Pack',
    slug: 'design-sprint-worksheet-pack',
    category: 'printables',
    short_description:
      'Facilitator worksheets covering discovery, problem framing, sketching, and review notes.',
    description:
      'Development sample entry demonstrating a printable workshop toolkit distributed digitally via Creatly. Exact URL omitted until verified.',
    price: 349,
    currency: 'INR',
    status: 'coming_soon',
    featured: false,
    is_sample: true,
    image_url: null,
    gallery_urls: [],
    preview_variant: 'printable-sprint',
    features: [
      'Problem definition and audience mapping sheets',
      'Clean 6-up wireframe sketching grids',
      'Post-session review and next-steps summary sheet',
      'Formatted for clean printing and tablet annotation',
    ],
    specs: [
      { label: 'File format', value: 'Print-ready PDF' },
      { label: 'Distribution', value: 'Creatly (link pending)' },
      { label: 'Ideal for', value: 'Product teams, studios, workshops' },
      { label: 'Record type', value: 'Development sample' },
    ],
    android_status: null,
    ios_status: null,
    availability_note:
      'Development sample listing. Exact Creatly URL will be added once verified.',
    links: [],
    sort_order: 7,
    created_at: '2026-01-22T09:00:00Z',
    updated_at: '2026-01-22T09:00:00Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000008',
    name: 'The Practical Product Grid',
    slug: 'the-practical-product-grid',
    category: 'books',
    short_description:
      'A pocket field manual for founders shaping clear digital products from sketch to launch.',
    description:
      'Development sample entry demonstrating a book listing distributed via Creatly and Amazon. Exact destination URLs omitted until verified.',
    price: 399,
    currency: 'INR',
    status: 'coming_soon',
    featured: false,
    is_sample: true,
    image_url: null,
    gallery_urls: [],
    preview_variant: 'book-manual',
    features: [
      'Concise checklists from idea definition through launch',
      'Plain-language guidance free of unnecessary jargon',
      'Digital edition planned for Creatly',
      'Physical paperback edition planned for Amazon',
    ],
    specs: [
      { label: 'Digital edition', value: 'Creatly (link pending)' },
      { label: 'Physical edition', value: 'Amazon (link pending)' },
      { label: 'Language', value: 'English' },
      { label: 'Record type', value: 'Development sample' },
    ],
    android_status: null,
    ios_status: null,
    availability_note:
      'Development sample listing. Verified store URLs will be added once published.',
    links: [],
    sort_order: 8,
    created_at: '2026-01-24T09:00:00Z',
    updated_at: '2026-01-24T09:00:00Z',
  },
];

export const categoryLabels: Record<Product['category'], string> = {
  websites: 'Websites',
  'mobile-apps': 'Mobile Apps',
  books: 'Books',
  printables: 'Printables',
};

export function formatPrice(price: number | null, currency: string): string {
  if (price === null || price === undefined) return 'Free';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `${currency} ${price}`;
  }
}

export function isSafeExternalUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
