import { siteConfig as staticSiteConfig } from '../data/siteConfig.ts';

export interface StudioMediaAsset {
  id: string;
  label: string;
  category: 'Brand' | 'Products' | 'Team' | 'Showcase';
  src: string;
}

/** Built-in studio media library available inside the Admin Panel image picker. */
export const STUDIO_MEDIA_LIBRARY: StudioMediaAsset[] = [
  {
    id: 'logo-official',
    label: 'Curve Studio Official Logo',
    category: 'Brand',
    src: '/assets/aistudio/Cromatic_Curve_Posters-03_d2194a77.png',
  },
  {
    id: 'app-icon-uploaded',
    label: 'Featured App Icon',
    category: 'Brand',
    src: '/assets/aistudio/icon.png_f488a975.png',
  },
  {
    id: 'hero-curve',
    label: 'Studio Showcase Hero',
    category: 'Showcase',
    src: '/src/assets/images/hero_curve_studio_1797932038504.jpg',
  },
  {
    id: 'mobile-hero',
    label: 'Mobile App Showcase',
    category: 'Showcase',
    src: '/src/assets/images/mobile_app_hero_clean_1798305210847.jpg',
  },
  {
    id: 'books-pub',
    label: 'Books & Publications Showcase',
    category: 'Showcase',
    src: '/src/assets/images/showcase_books_pub_1797946609000.jpg',
  },
  {
    id: 'prod-web-template',
    label: 'Website Template Preview',
    category: 'Products',
    src: '/src/assets/images/product_website_template_1797932038089.jpg',
  },
  {
    id: 'prod-web-commerce',
    label: 'Commerce Website Preview',
    category: 'Products',
    src: '/src/assets/images/product_website_commerce_1797932038735.jpg',
  },
  {
    id: 'prod-mobile-app',
    label: 'Mobile App Preview',
    category: 'Products',
    src: '/src/assets/images/product_mobile_app_1797932040338.jpg',
  },
  {
    id: 'app-screen-overview',
    label: 'App Screen — Daily Overview',
    category: 'Products',
    src: '/src/assets/images/app_screen_overview_1798723323656.jpg',
  },
  {
    id: 'app-screen-reminders',
    label: 'App Screen — Smart Reminders',
    category: 'Products',
    src: '/src/assets/images/app_screen_reminders_1798723325326.jpg',
  },
  {
    id: 'app-screen-export',
    label: 'App Screen — Document Export',
    category: 'Products',
    src: '/src/assets/images/app_screen_export_1798723323560.jpg',
  },
  {
    id: 'prod-book-edition',
    label: 'Book Edition Preview',
    category: 'Products',
    src: '/src/assets/images/product_book_edition_1797932040419.jpg',
  },
  {
    id: 'prod-printables',
    label: 'Printables Kit Preview',
    category: 'Products',
    src: '/src/assets/images/product_printables_kit_1797932041144.jpg',
  },
  {
    id: 'team-founder',
    label: 'Founder Portrait',
    category: 'Team',
    src: '/src/assets/images/team_founder_1798473908990.jpg',
  },
  {
    id: 'team-product',
    label: 'Product Designer Portrait',
    category: 'Team',
    src: '/src/assets/images/team_product_designer_1798473908158.jpg',
  },
  {
    id: 'team-fashion',
    label: 'Fashion Designer Portrait',
    category: 'Team',
    src: '/src/assets/images/team_fashion_designer_1798473908126.jpg',
  },
  {
    id: 'team-developer',
    label: 'Software Developer Portrait',
    category: 'Team',
    src: '/src/assets/images/team_software_developer_1798473908582.jpg',
  },
  {
    id: 'team-marketing',
    label: 'Digital Marketing Portrait',
    category: 'Team',
    src: '/src/assets/images/team_digital_marketing_1798473909519.jpg',
  },
];

export interface EditableTeamMember {
  id: string;
  number: string;
  role: string;
  shortRole: string;
  summary: string;
  image: string;
}

export interface EditableTunnelTile {
  id: string;
  src: string;
  alt: string;
  label: string;
}

export interface EditableSiteImages {
  homeAboutSpotlight: string;
  aboutStory: string;
  featuredAppIcon: string;
  brandLogo: string;
}

export interface EditableSiteContent {
  brandName: string;
  domain: string;
  tagline: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  homeAboutTitle: string;
  homeAboutBody: string;
  contactEmail: string;
  contactPhone: string;
  whatsappUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  xUrl: string;
  creatlyNote: string;
  amazonNote: string;
}

export interface RemoteSiteConfig {
  images: EditableSiteImages;
  teamMembers: EditableTeamMember[];
  tunnelTiles: EditableTunnelTile[];
  content: EditableSiteContent;
}

export const DEFAULT_SITE_IMAGES: EditableSiteImages = {
  homeAboutSpotlight: '/src/assets/images/mobile_app_hero_clean_1798305210847.jpg',
  aboutStory: '/src/assets/images/mobile_app_hero_clean_1798305210847.jpg',
  featuredAppIcon: '/assets/aistudio/icon.png_f488a975.png',
  brandLogo: '/assets/aistudio/Cromatic_Curve_Posters-03_d2194a77.png',
};

export const DEFAULT_TEAM_MEMBERS: EditableTeamMember[] = [
  {
    id: 'founder',
    number: '01',
    role: 'Founder',
    shortRole: 'Founder',
    summary:
      'Leads creative direction, product vision, and studio strategy from first idea through launch.',
    image: '/src/assets/images/team_founder_1798473908990.jpg',
  },
  {
    id: 'product-designer',
    number: '02',
    role: 'Product Designer',
    shortRole: 'Product',
    summary:
      'Shapes clear user journeys, interface systems, and calm everyday digital experiences.',
    image: '/src/assets/images/team_product_designer_1798473908158.jpg',
  },
  {
    id: 'fashion-designer',
    number: '03',
    role: 'Fashion Designer',
    shortRole: 'Fashion',
    summary:
      'Brings editorial silhouette sensibility, texture balance, and tactile visual direction.',
    image: '/src/assets/images/team_fashion_designer_1798473908126.jpg',
  },
  {
    id: 'software-developer',
    number: '04',
    role: 'Software Developer',
    shortRole: 'Developer',
    summary:
      'Engineers fast, accessible web and mobile applications built cleanly for real-world use.',
    image: '/src/assets/images/team_software_developer_1798473908582.jpg',
  },
  {
    id: 'digital-marketing',
    number: '05',
    role: 'Digital Marketing Executive',
    shortRole: 'Marketing',
    summary:
      'Drives thoughtful launch campaigns, brand storytelling, and measurable audience reach.',
    image: '/src/assets/images/team_digital_marketing_1798473909519.jpg',
  },
];

export const DEFAULT_TUNNEL_TILES: EditableTunnelTile[] = [
  { id: 'tile-1', src: '/src/assets/images/product_website_template_1797932038089.jpg', alt: 'Website template preview', label: 'Websites' },
  { id: 'tile-2', src: '/src/assets/images/product_book_edition_1797932040419.jpg', alt: 'Editorial book edition', label: 'Books' },
  { id: 'tile-3', src: '/src/assets/images/product_printables_kit_1797932041144.jpg', alt: 'Printable kit preview', label: 'Printables' },
  { id: 'tile-4', src: '/src/assets/images/product_website_commerce_1797932038735.jpg', alt: 'Commerce website preview', label: 'Commerce' },
  { id: 'tile-5', src: '/src/assets/images/hero_curve_studio_1797932038504.jpg', alt: 'Curve Studio showcase', label: 'Studio' },
  { id: 'tile-6', src: '/src/assets/images/mobile_app_hero_clean_1798305210847.jpg', alt: 'Mobile app interface preview', label: 'Mobile Apps' },
  { id: 'tile-7', src: '/src/assets/images/product_printables_kit_1797932041144.jpg', alt: 'Printable planner pack', label: 'Planners' },
  { id: 'tile-8', src: '/src/assets/images/showcase_books_pub_1797946609000.jpg', alt: 'Digital publication edition', label: 'Publications' },
  { id: 'tile-9', src: '/src/assets/images/product_mobile_app_1797932040338.jpg', alt: 'Mobile application mockup', label: 'Apps' },
  { id: 'tile-10', src: '/src/assets/images/showcase_books_pub_1797946609000.jpg', alt: 'Book layout showcase', label: 'Books' },
  { id: 'tile-11', src: '/src/assets/images/product_website_template_1797932038089.jpg', alt: 'Responsive website layout', label: 'Websites' },
  { id: 'tile-12', src: '/src/assets/images/product_book_edition_1797932040419.jpg', alt: 'Print edition book', label: 'Editions' },
  { id: 'tile-13', src: '/assets/aistudio/icon.png_f488a975.png', alt: 'Featured mobile app icon', label: 'Curve App' },
  { id: 'tile-14', src: '/src/assets/images/product_website_commerce_1797932038735.jpg', alt: 'Commerce site design', label: 'Commerce' },
  { id: 'tile-15', src: '/src/assets/images/mobile_app_hero_clean_1798305210847.jpg', alt: 'Mobile app UI system', label: 'UI Kits' },
  { id: 'tile-16', src: '/src/assets/images/hero_curve_studio_1797932038504.jpg', alt: 'Studio digital products', label: 'Products' },
];

export const DEFAULT_SITE_CONTENT: EditableSiteContent = {
  brandName: staticSiteConfig.brandName,
  domain: staticSiteConfig.domain,
  tagline: staticSiteConfig.tagline,
  heroTitleLine1: 'Ideas into products.',
  heroTitleLine2: 'Design into experiences.',
  heroSubtitle:
    'A digital creative studio and products platform building brand identities, responsive websites, mobile apps, books, and ready-made digital tools.',
  homeAboutTitle: 'Built by designers who ship.',
  homeAboutBody:
    'Curve Studio pairs clear visual direction with dependable engineering—whether building a bespoke product for a client or releasing digital tools of our own.',
  contactEmail: staticSiteConfig.contact.email || 'curvestudiotech@gmail.com',
  contactPhone: staticSiteConfig.contact.phone || '',
  whatsappUrl: staticSiteConfig.contact.whatsappUrl || '',
  instagramUrl: staticSiteConfig.social.find((s) => s.label === 'Instagram')?.href || '',
  linkedinUrl: staticSiteConfig.social.find((s) => s.label === 'LinkedIn')?.href || '',
  xUrl: staticSiteConfig.social.find((s) => s.label === 'X')?.href || '',
  creatlyNote: staticSiteConfig.externalPlatforms.creatlyNote,
  amazonNote: staticSiteConfig.externalPlatforms.amazonNote,
};

export const DEFAULT_REMOTE_SITE_CONFIG: RemoteSiteConfig = {
  images: DEFAULT_SITE_IMAGES,
  teamMembers: DEFAULT_TEAM_MEMBERS,
  tunnelTiles: DEFAULT_TUNNEL_TILES,
  content: DEFAULT_SITE_CONTENT,
};

/** Validates safe URLs matching Firestore rules (blocks javascript:, data:, vbscript:, etc.). */
export function isSafeMediaOrLinkUrl(url: string | null | undefined, allowEmpty = true): boolean {
  if (!url) return allowEmpty;
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.length > 1000) return false;
  return /^(https?:\/\/|\/src\/assets\/|\/assets\/|\/uploads\/)/i.test(trimmed);
}

/** Validates strictly external HTTPS/HTTP links for outbound buttons. */
export function isSafeOutboundUrl(url: string | null | undefined, allowEmpty = true): boolean {
  if (!url) return allowEmpty;
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.length > 1000) return false;
  return /^https?:\/\//i.test(trimmed);
}

export function slugifyProductName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}
