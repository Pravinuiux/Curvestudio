import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { sampleProducts } from '../data/sampleProducts.ts';
import type {
  MobileAppPageContent,
  Product,
  ProductLink,
  ProductPageTheme,
  ProductSpec,
} from '../types/studio.ts';
import { sanitizeAppPageForSave } from './mobileAppPageDefaults.ts';
import { sanitizeProductPageTheme } from './productTheme.ts';
import { db, handleFirestoreError, OWNER_EMAIL, OperationType } from './firebase.ts';
import {
  DEFAULT_REMOTE_SITE_CONFIG,
  isSafeMediaOrLinkUrl,
  isSafeOutboundUrl,
  slugifyProductName,
  type EditableSiteContent,
  type EditableSiteImages,
  type EditableTeamMember,
  type EditableTunnelTile,
  type RemoteSiteConfig,
} from './siteDefaults.ts';

import {
  DEFAULT_ALL_PAGES_CONTENT,
  type AllPagesContent,
  type EditableFaqItem,
  type EditablePrivacySection,
  type EditableProcessStep,
  type EditableServiceEntry,
} from './pageContentDefaults.ts';

const PRODUCTS_COLLECTION = 'products';
const SITE_CONFIG_COLLECTION = 'siteConfig';
const SITE_CONFIG_DOC_ID = 'global';
const SITE_PAGES_DOC_ID = 'pages';

function timestampToIso(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  const maybeTs = value as Timestamp;
  if (typeof maybeTs.toDate === 'function') {
    return maybeTs.toDate().toISOString();
  }
  return new Date().toISOString();
}

function mapDocToProduct(id: string, data: Record<string, unknown>): Product {
  const rawLinks = Array.isArray(data.links) ? data.links : [];
  const rawSpecs = Array.isArray(data.specs) ? data.specs : [];
  const rawFeatures = Array.isArray(data.features) ? data.features : [];
  const rawGallery = Array.isArray(data.gallery_urls) ? data.gallery_urls : [];

  return {
    id,
    name: String(data.name || ''),
    slug: String(data.slug || id),
    category: (data.category as Product['category']) || 'websites',
    short_description: String(data.short_description || ''),
    description: String(data.description || ''),
    price: typeof data.price === 'number' ? data.price : null,
    currency: String(data.currency || 'INR'),
    status: (data.status as Product['status']) || 'published',
    featured: Boolean(data.featured),
    is_sample: Boolean(data.is_sample),
    image_url: typeof data.image_url === 'string' && data.image_url.trim() ? data.image_url.trim() : null,
    gallery_urls: rawGallery.filter((u): u is string => typeof u === 'string' && isSafeMediaOrLinkUrl(u, false)),
    preview_variant: (data.preview_variant as Product['preview_variant']) || undefined,
    features: rawFeatures.filter((f): f is string => typeof f === 'string').slice(0, 20),
    specs: rawSpecs
      .filter((s): s is ProductSpec => Boolean(s && typeof s === 'object' && 'label' in s && 'value' in s))
      .map((s) => ({ label: String(s.label).slice(0, 80), value: String(s.value).slice(0, 200) }))
      .slice(0, 20),
    availability_note:
      typeof data.availability_note === 'string' && data.availability_note.trim()
        ? data.availability_note.trim()
        : null,
    android_status: (data.android_status as Product['android_status']) || null,
    ios_status: (data.ios_status as Product['ios_status']) || null,
    links: rawLinks
      .filter((l): l is ProductLink => Boolean(l && typeof l === 'object' && 'url' in l))
      .map((l, idx) => ({
        id: String(l.id || `link-${idx + 1}`).slice(0, 80),
        product_id: id,
        action_type: l.action_type || 'digital_download',
        label: String(l.label || '').slice(0, 100),
        url: String(l.url || '').slice(0, 1000),
        platform: l.platform || 'web',
        is_active: Boolean(l.is_active),
      }))
      .slice(0, 10),
    app_page:
      data.app_page && typeof data.app_page === 'object'
        ? (data.app_page as MobileAppPageContent)
        : null,
    page_theme: sanitizeProductPageTheme(data.page_theme),
    sort_order: typeof data.sort_order === 'number' ? data.sort_order : 100,
    created_at: timestampToIso(data.createdAt),
    updated_at: timestampToIso(data.updatedAt),
  };
}

/** Public read of published/coming_soon products (bounded & sorted on client to avoid index errors). */
export async function fetchPublicProducts(): Promise<Product[]> {
  try {
    const q = query(
      collection(db, PRODUCTS_COLLECTION),
      where('status', 'in', ['published', 'coming_soon']),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
  }
}

/** Owner-only read of all products including drafts and archived listings. */
export async function fetchAllProductsForAdmin(): Promise<Product[]> {
  try {
    const q = query(collection(db, PRODUCTS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
  }
}

export interface ProductInput {
  id?: string;
  name: string;
  slug: string;
  category: Product['category'];
  short_description: string;
  description: string;
  price: number | null;
  currency: string;
  status: Product['status'];
  featured: boolean;
  is_sample: boolean;
  image_url: string | null;
  gallery_urls?: string[];
  preview_variant?: Product['preview_variant'] | null;
  features: string[];
  specs: ProductSpec[];
  availability_note: string | null;
  android_status: Product['android_status'];
  ios_status: Product['ios_status'];
  links: ProductLink[];
  app_page?: MobileAppPageContent | null;
  page_theme?: ProductPageTheme | null;
  sort_order: number;
}

function buildSanitizedProductFields(input: ProductInput, productId: string) {
  const name = input.name.trim().slice(0, 120);
  if (!name) throw new Error('Product name is required.');

  const slug = slugifyProductName(input.slug || name);
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('Slug must contain only lowercase letters, numbers, and hyphens.');
  }

  const cleanImageUrl = input.image_url?.trim() || null;
  if (cleanImageUrl && !isSafeMediaOrLinkUrl(cleanImageUrl, false)) {
    throw new Error('Image URL must start with https://, http://, /src/assets/, or /assets/.');
  }

  const cleanGallery = (input.gallery_urls || [])
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 10);
  for (const url of cleanGallery) {
    if (!isSafeMediaOrLinkUrl(url, false)) {
      throw new Error('All gallery image URLs must be valid HTTPS, HTTP, or local asset paths.');
    }
  }

  const cleanLinks = (input.links || [])
    .filter((l) => l.url && l.url.trim())
    .slice(0, 10)
    .map((l, idx) => {
      const trimmed = l.url.trim();
      const isDirectAppBuild =
        l.action_type === 'apk_download' || l.action_type === 'ipa_download';
      const valid = isDirectAppBuild
        ? isSafeMediaOrLinkUrl(trimmed, false)
        : isSafeOutboundUrl(trimmed, false);
      if (!valid) {
        throw new Error(
          isDirectAppBuild
            ? `App file "${l.label || idx + 1}" must be an uploaded /uploads/apps/ file or an https:// URL.`
            : `Link "${l.label || idx + 1}" must start with https:// or http://.`,
        );
      }
      return {
        id: String(l.id || `link-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `link-${idx + 1}`,
        product_id: productId,
        action_type: l.action_type,
        label: (l.label || '').trim().slice(0, 100),
        url: trimmed.slice(0, 1000),
        platform: l.platform,
        is_active: Boolean(l.is_active),
      };
    });

  const cleanFeatures = (input.features || [])
    .map((f) => f.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 20);

  const cleanSpecs = (input.specs || [])
    .map((s) => ({
      label: s.label.trim().slice(0, 80),
      value: s.value.trim().slice(0, 200),
    }))
    .filter((s) => s.label && s.value)
    .slice(0, 20);

  const numericPrice =
    input.price === null || input.price === undefined || Number.isNaN(Number(input.price))
      ? null
      : Math.max(0, Math.min(10000000, Number(input.price)));

  const cleanCurrency = (input.currency || 'INR').trim().toUpperCase().slice(0, 8);
  const currency = cleanCurrency.length >= 3 ? cleanCurrency : 'INR';

  const sortOrder = Math.max(0, Math.min(10000, Math.round(Number(input.sort_order) || 0)));

  return {
    name,
    slug,
    category: input.category,
    short_description: (input.short_description || '').trim().slice(0, 400),
    description: (input.description || '').trim().slice(0, 4000),
    price: numericPrice,
    currency,
    status: input.status,
    featured: Boolean(input.featured),
    is_sample: Boolean(input.is_sample),
    image_url: cleanImageUrl,
    gallery_urls: cleanGallery,
    preview_variant: input.preview_variant || null,
    features: cleanFeatures,
    specs: cleanSpecs,
    availability_note: input.availability_note?.trim().slice(0, 500) || null,
    android_status: input.category === 'mobile-apps' ? input.android_status || 'coming_soon' : null,
    ios_status: input.category === 'mobile-apps' ? input.ios_status || 'coming_soon' : null,
    links: cleanLinks,
    app_page:
      input.category === 'mobile-apps' ? sanitizeAppPageForSave(input.app_page) : null,
    page_theme: sanitizeProductPageTheme(input.page_theme),
    sort_order: sortOrder,
  };
}

export async function createProductInFirestore(input: ProductInput): Promise<string> {
  const safeId = slugifyProductName(input.id || input.slug || input.name) || `product-${Date.now()}`;
  const docId = safeId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  const fields = buildSanitizedProductFields(input, docId);
  const path = `${PRODUCTS_COLLECTION}/${docId}`;

  try {
    await setDoc(doc(db, PRODUCTS_COLLECTION, docId), {
      ...fields,
      ownerEmail: OWNER_EMAIL,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductInFirestore(docId: string, input: ProductInput): Promise<void> {
  const fields = buildSanitizedProductFields(input, docId);
  const path = `${PRODUCTS_COLLECTION}/${docId}`;

  try {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, docId), {
      ...fields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductInFirestore(docId: string): Promise<void> {
  const path = `${PRODUCTS_COLLECTION}/${docId}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/** One-click owner helper: seeds the 8 current sample products into Firestore. */
export async function seedSampleProductsToFirestore(): Promise<number> {
  let count = 0;
  for (const item of sampleProducts) {
    const docId = slugifyProductName(item.slug);
    const ref = doc(db, PRODUCTS_COLLECTION, docId);
    const existing = await getDoc(ref);
    if (existing.exists()) continue;

    await createProductInFirestore({
      id: docId,
      name: item.name,
      slug: item.slug,
      category: item.category,
      short_description: item.short_description,
      description: item.description,
      price: item.price,
      currency: item.currency,
      status: item.status,
      featured: item.featured,
      is_sample: false,
      image_url: item.image_url,
      gallery_urls: item.gallery_urls,
      preview_variant: item.preview_variant || null,
      features: item.features,
      specs: item.specs,
      availability_note: item.availability_note,
      android_status: item.android_status,
      ios_status: item.ios_status,
      links: item.links,
      sort_order: item.sort_order,
    });
    count += 1;
  }
  return count;
}

/** Reads the single global siteConfig document with safe fallback merging to defaults. */
export async function fetchSiteConfig(): Promise<{
  config: RemoteSiteConfig;
  exists: boolean;
}> {
  const path = `${SITE_CONFIG_COLLECTION}/${SITE_CONFIG_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_CONFIG_COLLECTION, SITE_CONFIG_DOC_ID));
    if (!snap.exists()) {
      return { config: DEFAULT_REMOTE_SITE_CONFIG, exists: false };
    }
    const raw = snap.data() as Partial<RemoteSiteConfig>;
    const mergedImages: EditableSiteImages = {
      homeAboutSpotlight:
        isSafeMediaOrLinkUrl(raw.images?.homeAboutSpotlight, false) && raw.images?.homeAboutSpotlight
          ? raw.images.homeAboutSpotlight
          : DEFAULT_REMOTE_SITE_CONFIG.images.homeAboutSpotlight,
      aboutStory:
        isSafeMediaOrLinkUrl(raw.images?.aboutStory, false) && raw.images?.aboutStory
          ? raw.images.aboutStory
          : DEFAULT_REMOTE_SITE_CONFIG.images.aboutStory,
      featuredAppIcon:
        isSafeMediaOrLinkUrl(raw.images?.featuredAppIcon, false) && raw.images?.featuredAppIcon
          ? raw.images.featuredAppIcon
          : DEFAULT_REMOTE_SITE_CONFIG.images.featuredAppIcon,
      brandLogo:
        isSafeMediaOrLinkUrl(raw.images?.brandLogo, false) && raw.images?.brandLogo
          ? raw.images.brandLogo
          : DEFAULT_REMOTE_SITE_CONFIG.images.brandLogo,
    };

    const mergedTeam: EditableTeamMember[] =
      Array.isArray(raw.teamMembers) && raw.teamMembers.length > 0
        ? raw.teamMembers
            .slice(0, 12)
            .map((m, idx) => ({
              id: String(m.id || `member-${idx + 1}`),
              number: String(m.number || String(idx + 1).padStart(2, '0')),
              role: String(m.role || '').slice(0, 80),
              shortRole: String(m.shortRole || m.role || '').slice(0, 32),
              summary: String(m.summary || '').slice(0, 280),
              image: isSafeMediaOrLinkUrl(m.image, false) && m.image
                ? m.image
                : DEFAULT_REMOTE_SITE_CONFIG.teamMembers[idx]?.image ||
                  DEFAULT_REMOTE_SITE_CONFIG.images.homeAboutSpotlight,
            }))
        : DEFAULT_REMOTE_SITE_CONFIG.teamMembers;

    const mergedTunnel: EditableTunnelTile[] =
      Array.isArray(raw.tunnelTiles) && raw.tunnelTiles.length > 0
        ? raw.tunnelTiles.slice(0, 16).map((t, idx) => ({
            id: String(t.id || `tile-${idx + 1}`),
            src: isSafeMediaOrLinkUrl(t.src, false) && t.src
              ? t.src
              : DEFAULT_REMOTE_SITE_CONFIG.tunnelTiles[idx]?.src ||
                DEFAULT_REMOTE_SITE_CONFIG.images.homeAboutSpotlight,
            alt: String(t.alt || t.label || 'Product showcase').slice(0, 120),
            label: String(t.label || 'Product').slice(0, 40),
          }))
        : DEFAULT_REMOTE_SITE_CONFIG.tunnelTiles;

    const mergedContent: EditableSiteContent = {
      brandName: raw.content?.brandName ?? DEFAULT_REMOTE_SITE_CONFIG.content.brandName,
      domain: raw.content?.domain ?? DEFAULT_REMOTE_SITE_CONFIG.content.domain,
      tagline: raw.content?.tagline ?? DEFAULT_REMOTE_SITE_CONFIG.content.tagline,
      heroTitleLine1: raw.content?.heroTitleLine1 ?? DEFAULT_REMOTE_SITE_CONFIG.content.heroTitleLine1,
      heroTitleLine2: raw.content?.heroTitleLine2 ?? DEFAULT_REMOTE_SITE_CONFIG.content.heroTitleLine2,
      heroSubtitle: raw.content?.heroSubtitle ?? DEFAULT_REMOTE_SITE_CONFIG.content.heroSubtitle,
      homeAboutTitle: raw.content?.homeAboutTitle ?? DEFAULT_REMOTE_SITE_CONFIG.content.homeAboutTitle,
      homeAboutBody: raw.content?.homeAboutBody ?? DEFAULT_REMOTE_SITE_CONFIG.content.homeAboutBody,
      contactEmail: raw.content?.contactEmail ?? DEFAULT_REMOTE_SITE_CONFIG.content.contactEmail,
      contactPhone: raw.content?.contactPhone ?? DEFAULT_REMOTE_SITE_CONFIG.content.contactPhone,
      whatsappUrl: isSafeOutboundUrl(raw.content?.whatsappUrl)
        ? raw.content?.whatsappUrl || ''
        : '',
      instagramUrl: isSafeOutboundUrl(raw.content?.instagramUrl)
        ? raw.content?.instagramUrl || ''
        : '',
      linkedinUrl: isSafeOutboundUrl(raw.content?.linkedinUrl)
        ? raw.content?.linkedinUrl || ''
        : '',
      xUrl: isSafeOutboundUrl(raw.content?.xUrl) ? raw.content?.xUrl || '' : '',
      creatlyNote: raw.content?.creatlyNote ?? DEFAULT_REMOTE_SITE_CONFIG.content.creatlyNote,
      amazonNote: raw.content?.amazonNote ?? DEFAULT_REMOTE_SITE_CONFIG.content.amazonNote,
    };

    return {
      config: {
        images: mergedImages,
        teamMembers: mergedTeam,
        tunnelTiles: mergedTunnel,
        content: mergedContent,
      },
      exists: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/** Saves global site images, team portraits, tunnel tiles, and studio copy to Firestore. */
export async function saveSiteConfig(next: RemoteSiteConfig): Promise<void> {
  const path = `${SITE_CONFIG_COLLECTION}/${SITE_CONFIG_DOC_ID}`;

  const cleanImages: EditableSiteImages = {
    homeAboutSpotlight: next.images.homeAboutSpotlight.trim(),
    aboutStory: next.images.aboutStory.trim(),
    featuredAppIcon: next.images.featuredAppIcon.trim(),
    brandLogo: next.images.brandLogo.trim(),
  };
  for (const [k, url] of Object.entries(cleanImages)) {
    if (!isSafeMediaOrLinkUrl(url, true)) {
      throw new Error(`Invalid URL for image slot "${k}".`);
    }
  }

  const cleanContent: EditableSiteContent = {
    brandName: (next.content.brandName || '').trim().slice(0, 80),
    domain: (next.content.domain || '').trim().slice(0, 100),
    tagline: (next.content.tagline || '').trim().slice(0, 200),
    heroTitleLine1: (next.content.heroTitleLine1 || '').trim().slice(0, 120),
    heroTitleLine2: (next.content.heroTitleLine2 || '').trim().slice(0, 120),
    heroSubtitle: (next.content.heroSubtitle || '').trim().slice(0, 400),
    homeAboutTitle: (next.content.homeAboutTitle || '').trim().slice(0, 120),
    homeAboutBody: (next.content.homeAboutBody || '').trim().slice(0, 600),
    contactEmail: (next.content.contactEmail || '').trim().slice(0, 160),
    contactPhone: (next.content.contactPhone || '').trim().slice(0, 40),
    whatsappUrl: (next.content.whatsappUrl || '').trim().slice(0, 1000),
    instagramUrl: (next.content.instagramUrl || '').trim().slice(0, 1000),
    linkedinUrl: (next.content.linkedinUrl || '').trim().slice(0, 1000),
    xUrl: (next.content.xUrl || '').trim().slice(0, 1000),
    creatlyNote: (next.content.creatlyNote || '').trim().slice(0, 300),
    amazonNote: (next.content.amazonNote || '').trim().slice(0, 300),
  };

  for (const field of ['whatsappUrl', 'instagramUrl', 'linkedinUrl', 'xUrl'] as const) {
    if (!isSafeOutboundUrl(cleanContent[field], true)) {
      throw new Error(`${field} must start with https:// or http:// (or be empty).`);
    }
  }

  const cleanTeam: EditableTeamMember[] = next.teamMembers.slice(0, 12).map((m, idx) => {
    const img = (m.image || '').trim();
    if (!isSafeMediaOrLinkUrl(img, true)) {
      throw new Error(`Invalid portrait URL for team member "${m.role || idx + 1}".`);
    }
    return {
      id: (m.id || `member-${idx + 1}`).slice(0, 64),
      number: String(idx + 1).padStart(2, '0'),
      role: (m.role || '').trim().slice(0, 80),
      shortRole: (m.shortRole || m.role || '').trim().slice(0, 32),
      summary: (m.summary || '').trim().slice(0, 280),
      image: img,
    };
  });

  const cleanTunnel: EditableTunnelTile[] = next.tunnelTiles.slice(0, 16).map((t, idx) => {
    const src = (t.src || '').trim();
    if (!isSafeMediaOrLinkUrl(src, true)) {
      throw new Error(`Invalid image URL for tunnel tile #${idx + 1}.`);
    }
    return {
      id: (t.id || `tile-${idx + 1}`).slice(0, 64),
      src,
      alt: (t.alt || t.label || 'Product showcase').trim().slice(0, 120),
      label: (t.label || 'Product').trim().slice(0, 40),
    };
  });

  const ref = doc(db, SITE_CONFIG_COLLECTION, SITE_CONFIG_DOC_ID);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        images: cleanImages,
        teamMembers: cleanTeam,
        tunnelTiles: cleanTunnel,
        content: cleanContent,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        images: cleanImages,
        teamMembers: cleanTeam,
        tunnelTiles: cleanTunnel,
        content: cleanContent,
        ownerEmail: OWNER_EMAIL,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function cleanStr(val: unknown, fallback: string, maxLen = 1000): string {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, maxLen);
}

function mergeStringRecord<T extends Record<string, unknown>>(
  raw: Record<string, unknown> | undefined,
  defaults: T,
  maxLen = 1200,
): T {
  const out = { ...defaults } as Record<string, unknown>;
  if (!raw || typeof raw !== 'object') return defaults;
  for (const key of Object.keys(defaults)) {
    const defVal = defaults[key];
    if (typeof defVal === 'string') {
      out[key] = typeof raw[key] === 'string' ? (raw[key] as string).slice(0, maxLen) : defVal;
    }
  }
  return out as T;
}

function sanitizeFaqItems(raw: unknown, fallback: EditableFaqItem[]): EditableFaqItem[] {
  if (!Array.isArray(raw)) return fallback;
  return raw
    .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
    .slice(0, 20)
    .map((item) => ({
      question: cleanStr(item.question, '', 240).trim(),
      answer: cleanStr(item.answer, '', 1500).trim(),
    }));
}

function sanitizeProcessSteps(
  raw: unknown,
  fallback: EditableProcessStep[],
): EditableProcessStep[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  return raw
    .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
    .slice(0, 8)
    .map((item, idx) => ({
      number: cleanStr(item.number, String(idx + 1).padStart(2, '0'), 6).trim(),
      title: cleanStr(item.title, fallback[idx]?.title || '', 120).trim(),
      description: cleanStr(item.description, fallback[idx]?.description || '', 600).trim(),
      tags: Array.isArray(item.tags)
        ? item.tags
            .filter((t): t is string => typeof t === 'string')
            .map((t) => t.trim().slice(0, 60))
            .filter(Boolean)
            .slice(0, 8)
        : fallback[idx]?.tags || [],
    }));
}

function sanitizeServicesList(
  raw: unknown,
  fallback: EditableServiceEntry[],
): EditableServiceEntry[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  return raw
    .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
    .slice(0, 16)
    .map((item, idx) => {
      const title = cleanStr(item.title, fallback[idx]?.title || 'Service', 120).trim();
      const rawId = cleanStr(item.id, '', 64).trim();
      const safeId =
        slugifyProductName(rawId || title) || fallback[idx]?.id || `service-${idx + 1}`;
      return {
        id: safeId,
        number: cleanStr(item.number, String(idx + 1).padStart(2, '0'), 6).trim(),
        title,
        shortDescription: cleanStr(
          item.shortDescription,
          fallback[idx]?.shortDescription || '',
          400,
        ).trim(),
        description: cleanStr(item.description, fallback[idx]?.description || '', 1200).trim(),
        deliverables: Array.isArray(item.deliverables)
          ? item.deliverables
              .filter((d): d is string => typeof d === 'string')
              .map((d) => d.trim().slice(0, 120))
              .filter(Boolean)
              .slice(0, 12)
          : fallback[idx]?.deliverables || [],
        benefits: Array.isArray(item.benefits)
          ? item.benefits
              .filter((b): b is string => typeof b === 'string')
              .map((b) => b.trim().slice(0, 160))
              .filter(Boolean)
              .slice(0, 10)
          : fallback[idx]?.benefits || [],
      };
    });
}

function sanitizePrivacySections(
  raw: unknown,
  fallback: EditablePrivacySection[],
): EditablePrivacySection[] {
  if (!Array.isArray(raw)) return fallback;
  return raw
    .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
    .slice(0, 20)
    .map((item) => ({
      heading: cleanStr(item.heading, '', 160).trim(),
      body: cleanStr(item.body, '', 2500).trim(),
    }));
}

function mergeAllPages(raw: Record<string, unknown> | undefined): AllPagesContent {
  if (!raw) return DEFAULT_ALL_PAGES_CONTENT;

  const rawHome = raw.home as Record<string, unknown> | undefined;
  const rawProducts = raw.products as Record<string, unknown> | undefined;
  const rawServices = raw.services as Record<string, unknown> | undefined;
  const rawAbout = raw.about as Record<string, unknown> | undefined;
  const rawContact = raw.contact as Record<string, unknown> | undefined;
  const rawPrivacy = raw.privacy as Record<string, unknown> | undefined;

  const homeBase = mergeStringRecord(
    rawHome,
    DEFAULT_ALL_PAGES_CONTENT.home as unknown as Record<string, unknown>,
  );
  const aboutBase = mergeStringRecord(
    rawAbout,
    DEFAULT_ALL_PAGES_CONTENT.about as unknown as Record<string, unknown>,
  );
  const servicesBase = mergeStringRecord(
    rawServices,
    DEFAULT_ALL_PAGES_CONTENT.services as unknown as Record<string, unknown>,
  );
  const privacyBase = mergeStringRecord(
    rawPrivacy,
    DEFAULT_ALL_PAGES_CONTENT.privacy as unknown as Record<string, unknown>,
  );

  return {
    home: {
      ...(homeBase as unknown as AllPagesContent['home']),
      processSteps: sanitizeProcessSteps(
        rawHome?.processSteps,
        DEFAULT_ALL_PAGES_CONTENT.home.processSteps,
      ),
      faqItems: sanitizeFaqItems(rawHome?.faqItems, DEFAULT_ALL_PAGES_CONTENT.home.faqItems),
    },
    products: mergeStringRecord(
      rawProducts,
      DEFAULT_ALL_PAGES_CONTENT.products as unknown as Record<string, unknown>,
    ) as unknown as AllPagesContent['products'],
    services: {
      ...(servicesBase as unknown as AllPagesContent['services']),
      services: sanitizeServicesList(
        rawServices?.services,
        DEFAULT_ALL_PAGES_CONTENT.services.services,
      ),
    },
    about: aboutBase as unknown as AllPagesContent['about'],
    contact: mergeStringRecord(
      rawContact,
      DEFAULT_ALL_PAGES_CONTENT.contact as unknown as Record<string, unknown>,
    ) as unknown as AllPagesContent['contact'],
    privacy: {
      ...(privacyBase as unknown as AllPagesContent['privacy']),
      sections: sanitizePrivacySections(
        rawPrivacy?.sections,
        DEFAULT_ALL_PAGES_CONTENT.privacy.sections,
      ),
    },
  };
}

/** Reads the single `/siteConfig/pages` document with safe fallback merging to defaults. */
export async function fetchSitePages(): Promise<{
  pages: AllPagesContent;
  exists: boolean;
}> {
  const path = `${SITE_CONFIG_COLLECTION}/${SITE_PAGES_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_CONFIG_COLLECTION, SITE_PAGES_DOC_ID));
    if (!snap.exists()) {
      return { pages: DEFAULT_ALL_PAGES_CONTENT, exists: false };
    }
    return {
      pages: mergeAllPages(snap.data() as Record<string, unknown>),
      exists: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/** Saves all 6 pages' section-by-section editable text content to `/siteConfig/pages`. */
export async function saveSitePages(next: AllPagesContent): Promise<void> {
  const path = `${SITE_CONFIG_COLLECTION}/${SITE_PAGES_DOC_ID}`;
  const clean = mergeAllPages(next as unknown as Record<string, unknown>);
  const ref = doc(db, SITE_CONFIG_COLLECTION, SITE_PAGES_DOC_ID);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        home: clean.home,
        products: clean.products,
        services: clean.services,
        about: clean.about,
        contact: clean.contact,
        privacy: clean.privacy,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        home: clean.home,
        products: clean.products,
        services: clean.services,
        about: clean.about,
        contact: clean.contact,
        privacy: clean.privacy,
        ownerEmail: OWNER_EMAIL,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
