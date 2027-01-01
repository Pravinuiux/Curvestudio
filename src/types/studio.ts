export type ProductCategory = 'websites' | 'mobile-apps' | 'books' | 'printables';

export type ProductStatus = 'draft' | 'published' | 'coming_soon' | 'archived';

export type PlatformAvailability = 'available' | 'coming_soon' | 'unavailable';

export type ProductActionType =
  | 'live_demo'
  | 'android_download'
  | 'ios_download'
  | 'apk_download'
  | 'ipa_download'
  | 'digital_edition'
  | 'physical_edition'
  | 'digital_download';

export type ProductPlatform = 'web' | 'android' | 'ios' | 'creatly' | 'amazon';

export interface ProductLink {
  id: string;
  product_id: string;
  action_type: ProductActionType;
  label: string;
  url: string;
  platform: ProductPlatform;
  is_active: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface AppPageStep {
  number: string;
  title: string;
  description: string;
  image_url?: string;
}

export interface AppPageFeatureSpotlight {
  title: string;
  description: string;
  image_url?: string;
  points: string[];
}

export interface AppPageScreenshot {
  image_url: string;
  caption: string;
}

export interface AppPageFaqItem {
  question: string;
  answer: string;
}

export interface MobileAppPageContent {
  hero_kicker: string;
  hero_headline: string;
  hero_subtitle: string;
  hero_note: string;
  hero_image_url: string;
  highlights: string[];
  steps_heading: string;
  steps_subtitle: string;
  steps: AppPageStep[];
  features_heading: string;
  spotlights: AppPageFeatureSpotlight[];
  gallery_heading: string;
  screenshots: AppPageScreenshot[];
  privacy_heading: string;
  privacy_body: string;
  privacy_points: string[];
  faq_heading: string;
  faqs: AppPageFaqItem[];
  cta_headline: string;
  cta_subtitle: string;
}

export interface ProductPageTheme {
  enabled: boolean;
  accent: string;
  on_accent?: string;
  background?: string;
  surface?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  short_description: string;
  description: string;
  price: number | null;
  currency: string;
  status: ProductStatus;
  featured: boolean;
  is_sample: boolean;
  image_url: string | null;
  gallery_urls: string[];
  preview_variant?: 'website-grid' | 'mobile-notes' | 'book-manual' | 'printable-sprint';
  features: string[];
  specs: ProductSpec[];
  availability_note: string | null;
  android_status: PlatformAvailability | null;
  ios_status: PlatformAvailability | null;
  links: ProductLink[];
  app_page?: MobileAppPageContent | null;
  page_theme?: ProductPageTheme | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type EnquiryType = 'website_purchase' | 'project_enquiry';

export interface EnquiryPayload {
  enquiry_type: EnquiryType;
  name: string;
  email: string;
  phone?: string;
  business_name?: string;
  product_id?: string;
  service_type?: string;
  budget?: string;
  message?: string;
  website_url?: string; // honeypot field for spam protection
}

export interface SavedEnquiry {
  id: string;
  enquiry_type: EnquiryType;
  name: string;
  email: string;
  phone: string | null;
  business_name: string | null;
  product_id: string | null;
  product_name_snapshot: string | null;
  service_type: string | null;
  budget: string | null;
  message: string | null;
  status: 'new' | 'reviewing' | 'replied' | 'closed';
  email_notified: boolean;
  created_at: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  description: string;
  deliverables: string[];
  benefits: string[];
  workExampleTitle?: string;
  workExampleSummary?: string;
  relatedProductSlug?: string;
}

export interface ProductsApiResponse {
  products: Product[];
  source?: 'supabase' | 'sample_dev';
}

export interface ProductDetailApiResponse {
  product: Product;
  related?: Product[];
  source?: 'supabase' | 'sample_dev';
}
