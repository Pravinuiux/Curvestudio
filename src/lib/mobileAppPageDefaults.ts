import type {
  AppPageFaqItem,
  AppPageFeatureSpotlight,
  AppPageScreenshot,
  AppPageStep,
  MobileAppPageContent,
  Product,
} from '../types/studio.ts';
import { isSafeMediaOrLinkUrl } from './siteDefaults.ts';

export const DEFAULT_APP_SCREENS = {
  overview: '/src/assets/images/app_screen_overview_1798723323656.jpg',
  reminders: '/src/assets/images/app_screen_reminders_1798723325326.jpg',
  exportDoc: '/src/assets/images/app_screen_export_1798723323560.jpg',
  heroShowcase: '/src/assets/images/mobile_app_hero_clean_1798305210847.jpg',
};

function cleanText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function cleanOptionalText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanImageUrl(val: unknown, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return '';
  return isSafeMediaOrLinkUrl(trimmed, false) ? trimmed.slice(0, 1000) : fallback;
}

/**
 * Generates a complete, polished trackwarranty.app-style landing page for any
 * mobile app product — even immediately after creation before custom copy is added.
 */
export function buildDefaultAppPageContent(
  product: Pick<
    Product,
    'name' | 'short_description' | 'description' | 'features' | 'image_url' | 'gallery_urls' | 'price'
  >,
): MobileAppPageContent {
  const appName = product.name?.trim() || 'Your App';
  const heroScreen =
    product.gallery_urls?.[0] ||
    DEFAULT_APP_SCREENS.reminders;
  const secondScreen =
    product.gallery_urls?.[1] ||
    DEFAULT_APP_SCREENS.overview;
  const thirdScreen =
    product.gallery_urls?.[2] ||
    DEFAULT_APP_SCREENS.exportDoc;

  const featureA = product.features?.[0] || 'Fast capture designed for one-handed mobile use';
  const featureB = product.features?.[1] || 'Works offline first with instant local access';
  const featureC = product.features?.[2] || 'Timely reminders before important dates arrive';
  const featureD = product.features?.[3] || 'Clean, clutter-free layout built for everyday clarity';

  const freeLabel = product.price === null || product.price === 0 ? 'Free to download' : 'Simple one-time purchase';

  return {
    hero_kicker: `${appName} · Mobile App`,
    hero_headline: product.short_description?.trim()
      ? product.short_description.trim().replace(/\.$/, '')
      : `Everything you need from ${appName}, right in your pocket`,
    hero_subtitle:
      product.description?.trim() ||
      `${appName} keeps your daily workflow calm, organized, and accessible offline—with thoughtful reminders and fast sharing whenever you need it.`,
    hero_note: `${freeLabel} · Offline-first · Direct download available`,
    hero_image_url: heroScreen,
    highlights: [
      'Offline-first speed',
      'Zero intrusive ads',
      'One-tap export & share',
    ],
    steps_heading: 'Simple from the first tap',
    steps_subtitle: `Start using ${appName} in under a minute—no steep learning curve or unnecessary setup.`,
    steps: [
      {
        number: '01',
        title: 'Capture',
        description: `Open ${appName} and add your items, notes, or records in seconds with a clean one-handed flow.`,
        image_url: secondScreen,
      },
      {
        number: '02',
        title: 'Stay on track',
        description: 'Get timely local nudges before key dates slip by, with everything searchable instantly.',
        image_url: heroScreen,
      },
      {
        number: '03',
        title: 'Share or export',
        description: 'Bundle what you need into a tidy summary or backup file ready to send in a single tap.',
        image_url: thirdScreen,
      },
    ],
    features_heading: `Built around how you actually use ${appName}`,
    spotlights: [
      {
        title: 'Clear overview at a glance',
        description:
          'See what matters most right at the top. Filter quickly, check upcoming items, and move through your day without clutter.',
        image_url: secondScreen,
        points: [featureA, featureB],
      },
      {
        title: 'Smart reminders that stay quiet until needed',
        description:
          'Stay ahead of deadlines with clear countdowns and timely alerts—designed to keep you informed, never overwhelmed.',
        image_url: heroScreen,
        points: [featureC, featureD],
      },
      {
        title: 'Instant search & ready-to-share exports',
        description:
          'Find saved entries in milliseconds even offline, and export clean copies whenever you need to share or back up your records.',
        image_url: thirdScreen,
        points: [
          'Fast offline filtering across saved items',
          'Clean export format for sharing or safekeeping',
        ],
      },
    ],
    gallery_heading: `Inside ${appName}`,
    screenshots: [
      { image_url: heroScreen, caption: 'Upcoming schedule & smart countdowns' },
      { image_url: secondScreen, caption: 'Daily overview & quick status list' },
      { image_url: thirdScreen, caption: 'Instant offline search & export' },
    ],
    privacy_heading: 'Private by default. Built to last.',
    privacy_body:
      `${appName} keeps your personal data in your hands—stored locally first with calm defaults, no ad trackers, and full portability whenever you want a backup.`,
    privacy_points: [
      'Stored locally on your device first',
      'No ads or selling of personal data',
      'Direct installer downloads when not on app stores',
    ],
    faq_heading: 'Frequently asked questions',
    faqs: [
      {
        question: `Is ${appName} free to use?`,
        answer:
          product.price === null || product.price === 0
            ? `Yes—${appName} is free to download and start using right away.`
            : `Pricing details are shown right on this listing. Contact Curve Studio if you need team or custom licensing.`,
      },
      {
        question: 'Does it work offline?',
        answer:
          'Yes. Core views and saved items are designed to open quickly on your device even with limited or no connection.',
      },
      {
        question: 'How do I install if it is not on Google Play or the App Store?',
        answer:
          'Use the direct download button at the top of this page to grab the Android APK or iOS IPA installer directly from Curve Studio.',
      },
      {
        question: 'Will iOS and Android updates be posted here?',
        answer:
          'Yes. Whenever a new build or store link goes live, this page updates automatically with the latest download option.',
      },
    ],
    cta_headline: `Ready to try ${appName}?`,
    cta_subtitle:
      'Download the latest release directly or reach out to Curve Studio for support, feedback, or custom builds.',
  };
}

/**
 * Merges a raw Firestore `app_page` object safely onto defaults derived from the product.
 */
export function mergeAppPageContent(
  raw: Partial<MobileAppPageContent> | null | undefined,
  product: Pick<
    Product,
    'name' | 'short_description' | 'description' | 'features' | 'image_url' | 'gallery_urls' | 'price'
  >,
): MobileAppPageContent {
  const defaults = buildDefaultAppPageContent(product);
  if (!raw || typeof raw !== 'object') return defaults;

  const steps: AppPageStep[] =
    Array.isArray(raw.steps) && raw.steps.length > 0
      ? raw.steps.slice(0, 6).map((s, idx) => ({
          number: cleanText(s?.number, String(idx + 1).padStart(2, '0'), 6),
          title: cleanOptionalText(s?.title, 100),
          description: cleanOptionalText(s?.description, 320),
          image_url: cleanImageUrl(s?.image_url, ''),
        }))
      : defaults.steps;

  const spotlights: AppPageFeatureSpotlight[] =
    Array.isArray(raw.spotlights) && raw.spotlights.length > 0
      ? raw.spotlights.slice(0, 6).map((sp) => ({
          title: cleanOptionalText(sp?.title, 140),
          description: cleanOptionalText(sp?.description, 500),
          image_url: cleanImageUrl(sp?.image_url, ''),
          points: Array.isArray(sp?.points)
            ? sp.points
                .filter((p): p is string => typeof p === 'string')
                .map((p) => p.trim().slice(0, 180))
                .filter(Boolean)
                .slice(0, 6)
            : [],
        }))
      : defaults.spotlights;

  const screenshots: AppPageScreenshot[] =
    Array.isArray(raw.screenshots) && raw.screenshots.length > 0
      ? raw.screenshots
          .slice(0, 8)
          .map((sc) => ({
            image_url: cleanImageUrl(sc?.image_url, ''),
            caption: cleanOptionalText(sc?.caption, 120),
          }))
          .filter((sc) => Boolean(sc.image_url))
      : defaults.screenshots;

  const faqs: AppPageFaqItem[] =
    Array.isArray(raw.faqs) && raw.faqs.length > 0
      ? raw.faqs
          .slice(0, 12)
          .map((f) => ({
            question: cleanOptionalText(f?.question, 220),
            answer: cleanOptionalText(f?.answer, 1000),
          }))
          .filter((f) => f.question && f.answer)
      : defaults.faqs;

  const highlights =
    Array.isArray(raw.highlights) && raw.highlights.length > 0
      ? raw.highlights
          .filter((h): h is string => typeof h === 'string')
          .map((h) => h.trim().slice(0, 60))
          .filter(Boolean)
          .slice(0, 4)
      : defaults.highlights;

  const privacyPoints =
    Array.isArray(raw.privacy_points) && raw.privacy_points.length > 0
      ? raw.privacy_points
          .filter((p): p is string => typeof p === 'string')
          .map((p) => p.trim().slice(0, 120))
          .filter(Boolean)
          .slice(0, 6)
      : defaults.privacy_points;

  return {
    hero_kicker: cleanText(raw.hero_kicker, defaults.hero_kicker, 80),
    hero_headline: cleanText(raw.hero_headline, defaults.hero_headline, 180),
    hero_subtitle: cleanText(raw.hero_subtitle, defaults.hero_subtitle, 600),
    hero_note: cleanText(raw.hero_note, defaults.hero_note, 140),
    hero_image_url: cleanImageUrl(raw.hero_image_url, defaults.hero_image_url) || defaults.hero_image_url,
    highlights,
    steps_heading: cleanText(raw.steps_heading, defaults.steps_heading, 140),
    steps_subtitle: cleanText(raw.steps_subtitle, defaults.steps_subtitle, 300),
    steps,
    features_heading: cleanText(raw.features_heading, defaults.features_heading, 140),
    spotlights,
    gallery_heading: cleanText(raw.gallery_heading, defaults.gallery_heading, 120),
    screenshots,
    privacy_heading: cleanText(raw.privacy_heading, defaults.privacy_heading, 140),
    privacy_body: cleanText(raw.privacy_body, defaults.privacy_body, 500),
    privacy_points: privacyPoints,
    faq_heading: cleanText(raw.faq_heading, defaults.faq_heading, 120),
    faqs,
    cta_headline: cleanText(raw.cta_headline, defaults.cta_headline, 140),
    cta_subtitle: cleanText(raw.cta_subtitle, defaults.cta_subtitle, 300),
  };
}

/**
 * Sanitizes editor input before persisting to Firestore. Throws on unsafe image URLs.
 */
export function sanitizeAppPageForSave(raw: MobileAppPageContent | null | undefined): MobileAppPageContent | null {
  if (!raw || typeof raw !== 'object') return null;

  const assertSafeImg = (url: string | undefined, label: string): string => {
    const trimmed = (url || '').trim();
    if (!trimmed) return '';
    if (!isSafeMediaOrLinkUrl(trimmed, false)) {
      throw new Error(`Invalid image URL for ${label}. Use an https:// URL or pick from the Media Library.`);
    }
    return trimmed.slice(0, 1000);
  };

  return {
    hero_kicker: (raw.hero_kicker || '').trim().slice(0, 80),
    hero_headline: (raw.hero_headline || '').trim().slice(0, 180),
    hero_subtitle: (raw.hero_subtitle || '').trim().slice(0, 600),
    hero_note: (raw.hero_note || '').trim().slice(0, 140),
    hero_image_url: assertSafeImg(raw.hero_image_url, 'Hero App Screenshot'),
    highlights: (raw.highlights || [])
      .map((h) => h.trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 4),
    steps_heading: (raw.steps_heading || '').trim().slice(0, 140),
    steps_subtitle: (raw.steps_subtitle || '').trim().slice(0, 300),
    steps: (raw.steps || []).slice(0, 6).map((s, idx) => ({
      number: (s.number || String(idx + 1).padStart(2, '0')).trim().slice(0, 6),
      title: (s.title || '').trim().slice(0, 100),
      description: (s.description || '').trim().slice(0, 320),
      image_url: assertSafeImg(s.image_url, `Step ${idx + 1} screenshot`),
    })),
    features_heading: (raw.features_heading || '').trim().slice(0, 140),
    spotlights: (raw.spotlights || []).slice(0, 6).map((sp, idx) => ({
      title: (sp.title || '').trim().slice(0, 140),
      description: (sp.description || '').trim().slice(0, 500),
      image_url: assertSafeImg(sp.image_url, `Feature spotlight ${idx + 1} image`),
      points: (sp.points || [])
        .map((p) => p.trim().slice(0, 180))
        .filter(Boolean)
        .slice(0, 6),
    })),
    gallery_heading: (raw.gallery_heading || '').trim().slice(0, 120),
    screenshots: (raw.screenshots || [])
      .slice(0, 8)
      .map((sc, idx) => ({
        image_url: assertSafeImg(sc.image_url, `Screenshot ${idx + 1}`),
        caption: (sc.caption || '').trim().slice(0, 120),
      }))
      .filter((sc) => Boolean(sc.image_url)),
    privacy_heading: (raw.privacy_heading || '').trim().slice(0, 140),
    privacy_body: (raw.privacy_body || '').trim().slice(0, 500),
    privacy_points: (raw.privacy_points || [])
      .map((p) => p.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 6),
    faq_heading: (raw.faq_heading || '').trim().slice(0, 120),
    faqs: (raw.faqs || [])
      .slice(0, 12)
      .map((f) => ({
        question: (f.question || '').trim().slice(0, 220),
        answer: (f.answer || '').trim().slice(0, 1000),
      }))
      .filter((f) => f.question || f.answer),
    cta_headline: (raw.cta_headline || '').trim().slice(0, 140),
    cta_subtitle: (raw.cta_subtitle || '').trim().slice(0, 300),
  };
}
