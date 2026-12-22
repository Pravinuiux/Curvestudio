import type { ServiceItem } from '../types/studio.ts';

const env =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env
    : ({} as Record<string, string | undefined>);

const rawSocial = [
  { label: 'Instagram', href: env.VITE_SOCIAL_INSTAGRAM?.trim() || '' },
  { label: 'LinkedIn', href: env.VITE_SOCIAL_LINKEDIN?.trim() || '' },
  { label: 'X', href: env.VITE_SOCIAL_X?.trim() || '' },
].filter((item) => /^https:\/\//i.test(item.href));

const rawWhatsapp = env.VITE_CONTACT_WHATSAPP?.trim() || '';
const safeWhatsappUrl = /^https:\/\//i.test(rawWhatsapp) ? rawWhatsapp : '';

export const siteConfig = {
  brandName: 'Curve Studio',
  domain: 'curvestudio.in',
  tagline: 'Ideas into products. Design into experiences.',
  siteUrl: (env.VITE_SITE_URL?.trim() || 'https://curvestudio.in').replace(/\/+$/, ''),
  contact: {
    // Only populate when genuinely configured via environment variables
    email: env.VITE_CONTACT_EMAIL?.trim() || '',
    phone: env.VITE_CONTACT_PHONE?.trim() || '',
    whatsappUrl: safeWhatsappUrl,
  },
  social: rawSocial,
  externalPlatforms: {
    creatlyNote: 'Digital editions and printables are fulfilled externally via Creatly.',
    amazonNote: 'Physical print editions are fulfilled externally via Amazon.',
  },
};

export const processSteps = [
  {
    number: '01',
    title: 'Discover',
    description:
      'We study your goals, audience, constraints, and context so every design decision starts from clear facts.',
  },
  {
    number: '02',
    title: 'Define',
    description:
      'We map scope, structure, content hierarchy, and technical requirements into a practical blueprint.',
  },
  {
    number: '03',
    title: 'Design',
    description:
      'We craft typography, layouts, visual identity, and interactive prototypes shaped for clarity and usability.',
  },
  {
    number: '04',
    title: 'Develop',
    description:
      'We engineer responsive, accessible, production-ready websites, mobile apps, and print deliverables.',
  },
  {
    number: '05',
    title: 'Improve',
    description:
      'We refine details after real-world feedback, polishing performance, legibility, and long-term maintainability.',
  },
];

export const servicesList: ServiceItem[] = [
  {
    id: 'branding-identity',
    number: '01',
    title: 'Branding and Identity',
    shortDescription:
      'Thoughtful visual systems, logos, typography, and brand guidelines built for lasting clarity.',
    description:
      'We build cohesive visual identities that help new ventures and growing businesses present themselves clearly across digital screens and printed touchpoints.',
    deliverables: [
      'Wordmark, monogram, and responsive logo suite',
      'Color palette and typographic pairing system',
      'Brand usage guide covering spacing, tone, and layouts',
      'Stationery, pitch deck, and social profile templates',
    ],
    benefits: [
      'Consistent visual voice across web, print, and social channels',
      'Faster creative production with reusable rules and templates',
      'Clear differentiation without visual clutter',
    ],
  },
  {
    id: 'website-design-development',
    number: '02',
    title: 'Website Design and Development',
    shortDescription:
      'Fast, responsive websites tailored for businesses, portfolios, and digital product showcases.',
    description:
      'From custom marketing sites to structured product catalogues, we design and build clean websites engineered for speed, accessibility, and effortless mobile usability.',
    deliverables: [
      'Information architecture, wireframes, and visual UI design',
      'Responsive frontend and backend engineering',
      'Validated enquiry forms and external platform integrations',
      'SEO metadata, performance tuning, and launch checklist',
    ],
    benefits: [
      'Reliable rendering across mobile, tablet, and desktop screens',
      'Clear navigation that guides visitors to take action',
      'Maintainable codebase ready for future expansion',
    ],
  },
  {
    id: 'app-design-development',
    number: '03',
    title: 'App Design and Development',
    shortDescription:
      'Intuitive mobile app UI/UX design and engineering for both Android and iOS platforms.',
    description:
      'We design calm, thumb-friendly mobile interfaces and develop dependable Android and iOS applications focused on real everyday utility.',
    deliverables: [
      'User flows, screen architecture, and interactive prototypes',
      'Design system components tailored to Android and iOS',
      'Application development and API integration',
      'Store listing graphics and release preparation',
    ],
    benefits: [
      'Lower user friction with clear navigation and readable hierarchy',
      'Consistent visual polish across varying device sizes',
      'Structured handoff ready for Play Store and App Store publishing',
    ],
  },
  {
    id: 'social-media-creatives',
    number: '04',
    title: 'Social Media Creatives',
    shortDescription:
      'Clean campaign graphics, ad creatives, and reusable templates designed to stop the scroll thoughtfully.',
    description:
      'We create sharp, on-brand visual assets for product launches, announcements, carousels, and digital advertising campaigns across major social platforms.',
    deliverables: [
      'Launch campaign and announcement creative sets',
      'Carousel narratives and promotional ad variations',
      'Editable template systems for ongoing internal publishing',
      'Platform-sized exports for Instagram, LinkedIn, and X',
    ],
    benefits: [
      'Cohesive campaign presence aligned with your website and brand',
      'Less time spent rebuilding layouts from scratch each week',
      'Readable copy hierarchy optimized for small mobile screens',
    ],
  },
  {
    id: 'print-publication-design',
    number: '05',
    title: 'Print and Publication Design',
    shortDescription:
      'Brochures, catalogues, marketing collateral, and stationery crafted with crisp typographic discipline.',
    description:
      'We translate digital brand systems into tactile printed pieces—brochures, company profiles, flyers, event collateral, and packaging inserts prepared accurately for press.',
    deliverables: [
      'Multi-fold brochures, pitch handouts, and lookbooks',
      'Marketing flyers, posters, and stationery systems',
      'Press-ready CMYK PDFs with bleed and trim specifications',
      'Digital shareable PDF equivalents',
    ],
    benefits: [
      'Accurate color, margin, and binding setup for reliable printing',
      'Consistent polish across in-person and digital touchpoints',
      'Clear hierarchy that readers can scan effortlessly',
    ],
  },
  {
    id: 'book-digital-publication-design',
    number: '06',
    title: 'Book and Digital Publication Design',
    shortDescription:
      'Editorial cover design, interior typesetting, and formatting for print books, ebooks, and guides.',
    description:
      'We partner with authors, educators, and organizations to turn manuscripts into refined print books, ePub ebooks, and interactive PDF publications ready for distribution.',
    deliverables: [
      'Front, spine, and back cover artwork for print and digital',
      'Interior chapter layouts, typography, and diagram design',
      'Print-ready interior PDFs suited for Amazon KDP and local presses',
      'Digital PDF and ebook formatting suited for Creatly distribution',
    ],
    benefits: [
      'Comfortable long-form reading rhythm across paper and screens',
      'Cohesive packaging that signals care and credibility',
      'Dual-format output prepared for both digital and physical stores',
    ],
  },
];

export const budgetRanges = [
  'Under ₹25,000',
  '₹25,000 – ₹75,000',
  '₹75,000 – ₹1,50,000',
  '₹1,50,000+',
  'Not sure yet',
];
