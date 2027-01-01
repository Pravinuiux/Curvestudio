import { Plus, Trash2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type { ProductInput } from '../../lib/firebaseServices.ts';
import { slugifyProductName } from '../../lib/siteDefaults.ts';
import {
  buildDefaultAppPageContent,
  mergeAppPageContent,
} from '../../lib/mobileAppPageDefaults.ts';
import {
  getDefaultProductPageTheme,
  isValidHexColor,
} from '../../lib/productTheme.ts';
import type {
  MobileAppPageContent,
  PlatformAvailability,
  Product,
  ProductActionType,
  ProductCategory,
  ProductLink,
  ProductPageTheme,
  ProductPlatform,
  ProductSpec,
  ProductStatus,
} from '../../types/studio.ts';
import { AdminAppFileField } from './AdminAppFileField.tsx';
import { AdminAppPageEditor } from './AdminAppPageEditor.tsx';
import { AdminImageField } from './AdminImageField.tsx';
import { AdminProductThemeField } from './AdminProductThemeField.tsx';

interface AdminProductEditorProps {
  open: boolean;
  editingProduct: Product | null;
  initialTab?: 'core' | 'app-page';
  saving: boolean;
  onClose: () => void;
  onSave: (input: ProductInput, existingId: string | null) => Promise<void>;
}

const ACTION_TYPES: Array<{ value: ProductActionType; label: string }> = [
  { value: 'live_demo', label: 'Live Website Demo' },
  { value: 'android_download', label: 'Android / Google Play' },
  { value: 'ios_download', label: 'iOS / App Store' },
  { value: 'digital_edition', label: 'Digital Edition (Book)' },
  { value: 'physical_edition', label: 'Physical Edition (Book)' },
  { value: 'digital_download', label: 'Digital Download (Printable)' },
];

const PLATFORMS: Array<{ value: ProductPlatform; label: string }> = [
  { value: 'web', label: 'Web' },
  { value: 'android', label: 'Android' },
  { value: 'ios', label: 'iOS' },
  { value: 'creatly', label: 'Creatly' },
  { value: 'amazon', label: 'Amazon' },
];

export function AdminProductEditor({
  open,
  editingProduct,
  initialTab = 'core',
  saving,
  onClose,
  onSave,
}: AdminProductEditorProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState<ProductCategory>('websites');
  const [status, setStatus] = useState<ProductStatus>('published');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [sortOrder, setSortOrder] = useState('1');
  const [featured, setFeatured] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [availabilityNote, setAvailabilityNote] = useState('');
  const [androidStatus, setAndroidStatus] = useState<PlatformAvailability>('coming_soon');
  const [iosStatus, setIosStatus] = useState<PlatformAvailability>('coming_soon');
  const [androidApkUrl, setAndroidApkUrl] = useState('');
  const [iosIpaUrl, setIosIpaUrl] = useState('');
  const [features, setFeatures] = useState<string[]>(['']);
  const [specs, setSpecs] = useState<ProductSpec[]>([{ label: '', value: '' }]);
  const [links, setLinks] = useState<ProductLink[]>([]);
  const [editorTab, setEditorTab] = useState<'core' | 'app-page'>('core');
  const [appPage, setAppPage] = useState<MobileAppPageContent>(() =>
    buildDefaultAppPageContent({
      name: '',
      short_description: '',
      description: '',
      features: [],
      image_url: null,
      gallery_urls: [],
      price: null,
    }),
  );
  const [pageTheme, setPageTheme] = useState<ProductPageTheme>(() =>
    getDefaultProductPageTheme(),
  );
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    if (editingProduct) {
      setName(editingProduct.name);
      setSlug(editingProduct.slug);
      setSlugTouched(true);
      setCategory(editingProduct.category);
      setStatus(editingProduct.status);
      setPrice(editingProduct.price === null ? '' : String(editingProduct.price));
      setCurrency(editingProduct.currency || 'INR');
      setSortOrder(String(editingProduct.sort_order ?? 1));
      setFeatured(Boolean(editingProduct.featured));
      setImageUrl(editingProduct.image_url || '');
      setShortDescription(editingProduct.short_description || '');
      setDescription(editingProduct.description || '');
      setAvailabilityNote(editingProduct.availability_note || '');
      setAndroidStatus(editingProduct.android_status || 'coming_soon');
      setIosStatus(editingProduct.ios_status || 'coming_soon');
      const existingApk = editingProduct.links.find((l) => l.action_type === 'apk_download');
      const existingIpa = editingProduct.links.find((l) => l.action_type === 'ipa_download');
      setAndroidApkUrl(existingApk?.url || '');
      setIosIpaUrl(existingIpa?.url || '');
      setFeatures(editingProduct.features.length > 0 ? [...editingProduct.features] : ['']);
      setSpecs(editingProduct.specs.length > 0 ? [...editingProduct.specs] : [{ label: '', value: '' }]);
      const otherLinks = editingProduct.links.filter(
        (l) => l.action_type !== 'apk_download' && l.action_type !== 'ipa_download',
      );
      setLinks(otherLinks.length > 0 ? otherLinks.map((l) => ({ ...l })) : []);
      setAppPage(mergeAppPageContent(editingProduct.app_page, editingProduct));
      setPageTheme(
        editingProduct.page_theme && editingProduct.page_theme.enabled
          ? { ...getDefaultProductPageTheme(), ...editingProduct.page_theme }
          : getDefaultProductPageTheme(),
      );
      setEditorTab(
        editingProduct.category === 'mobile-apps' && initialTab === 'app-page'
          ? 'app-page'
          : 'core',
      );
    } else {
      setName('');
      setSlug('');
      setSlugTouched(false);
      setCategory('websites');
      setStatus('published');
      setPrice('');
      setCurrency('INR');
      setSortOrder('1');
      setFeatured(false);
      setImageUrl('');
      setShortDescription('');
      setDescription('');
      setAvailabilityNote('');
      setAndroidStatus('coming_soon');
      setIosStatus('coming_soon');
      setAndroidApkUrl('');
      setIosIpaUrl('');
      setFeatures(['']);
      setSpecs([{ label: '', value: '' }]);
      setLinks([]);
      setAppPage(
        buildDefaultAppPageContent({
          name: '',
          short_description: '',
          description: '',
          features: [],
          image_url: null,
          gallery_urls: [],
          price: null,
        }),
      );
      setPageTheme(getDefaultProductPageTheme());
      setEditorTab('core');
    }
  }, [open, editingProduct, initialTab]);

  if (!open) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched && !editingProduct) {
      setSlug(slugifyProductName(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Please enter a product name.');
      return;
    }

    const parsedPrice = price.trim() === '' ? null : Number(price);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      setFormError('Price must be a positive number or left blank for Free.');
      return;
    }

    const finalLinks: ProductLink[] = links.filter(
      (l) => l.action_type !== 'apk_download' && l.action_type !== 'ipa_download',
    );
    if (category === 'mobile-apps') {
      const trimmedApk = androidApkUrl.trim();
      const trimmedIpa = iosIpaUrl.trim();
      if (trimmedApk) {
        finalLinks.push({
          id: `link-apk-${editingProduct?.id || 'new'}`,
          product_id: editingProduct?.id || '',
          action_type: 'apk_download',
          label: 'Download Android App (APK)',
          url: trimmedApk,
          platform: 'android',
          is_active: true,
        });
      }
      if (trimmedIpa) {
        finalLinks.push({
          id: `link-ipa-${editingProduct?.id || 'new'}`,
          product_id: editingProduct?.id || '',
          action_type: 'ipa_download',
          label: 'Download iOS App (IPA)',
          url: trimmedIpa,
          platform: 'ios',
          is_active: true,
        });
      }
    }

    if (finalLinks.length > 10) {
      setFormError('Products can have at most 10 links including direct app downloads.');
      return;
    }

    if (pageTheme.enabled && !isValidHexColor(pageTheme.accent)) {
      setFormError('Primary accent colour must be a valid 6-digit hex code like #2563EB.');
      return;
    }

    const input: ProductInput = {
      id: editingProduct?.id,
      name: name.trim(),
      slug: slugifyProductName(slug || name),
      category,
      short_description: shortDescription.trim(),
      description: description.trim(),
      price: parsedPrice,
      currency: currency.trim().toUpperCase() || 'INR',
      status,
      featured,
      is_sample: false,
      image_url: imageUrl.trim() || null,
      gallery_urls: editingProduct?.gallery_urls || [],
      preview_variant: editingProduct?.preview_variant || null,
      features: features.map((f) => f.trim()).filter(Boolean),
      specs: specs.map((s) => ({ label: s.label.trim(), value: s.value.trim() })).filter((s) => s.label && s.value),
      availability_note: availabilityNote.trim() || null,
      android_status: category === 'mobile-apps' ? androidStatus : null,
      ios_status: category === 'mobile-apps' ? iosStatus : null,
      links: finalLinks,
      app_page: category === 'mobile-apps' ? appPage : null,
      page_theme: pageTheme.enabled ? pageTheme : null,
      sort_order: Number(sortOrder) || 1,
    };

    try {
      await onSave(input, editingProduct?.id || null);
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? `Edit ${editingProduct.name}` : 'Add new product'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[22px] border border-border-default bg-bg-primary text-text-primary shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FF5500]">
              {editingProduct ? 'Edit Product' : 'New Product'}
            </p>
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {editingProduct ? editingProduct.name : 'Add product to catalogue'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-text-secondary transition-colors hover:border-[#FF5500] hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Bar when editing a Mobile App */}
        {category === 'mobile-apps' && (
          <div className="flex items-center gap-2 border-b border-border-subtle px-6 py-2.5">
            <button
              type="button"
              onClick={() => setEditorTab('core')}
              className={`rounded-lg px-4 py-1.5 font-display text-xs font-semibold transition-colors ${
                editorTab === 'core'
                  ? 'bg-[#FF5500] text-[#000000]'
                  : 'border border-border-subtle text-text-secondary hover:border-[#FF5500] hover:text-text-primary'
              }`}
            >
              Core Details &amp; Downloads
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('app-page')}
              className={`rounded-lg px-4 py-1.5 font-display text-xs font-semibold transition-colors ${
                editorTab === 'app-page'
                  ? 'bg-[#FF5500] text-[#000000]'
                  : 'border border-border-subtle text-text-secondary hover:border-[#FF5500] hover:text-text-primary'
              }`}
            >
              App Landing Page (Content &amp; Images)
            </button>
          </div>
        )}

        {/* Scrollable Fields */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {formError && (
            <div role="alert" className="rounded-xl border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-sm text-text-primary">
              {formError}
            </div>
          )}

          {category === 'mobile-apps' && editorTab === 'app-page' ? (
            <AdminAppPageEditor
              value={appPage}
              onChange={setAppPage}
              onResetDefaults={() =>
                setAppPage(
                  buildDefaultAppPageContent({
                    name,
                    short_description: shortDescription,
                    description,
                    features: features.filter(Boolean),
                    image_url: imageUrl || null,
                    gallery_urls: editingProduct?.gallery_urls || [],
                    price: price.trim() === '' ? null : Number(price),
                  }),
                )
              }
            />
          ) : (
            <>

          {/* Product Cover Image */}
          <AdminImageField
            label="Product cover image"
            description="Shown on the Home featured row, Products catalogue, and product detail page."
            value={imageUrl}
            onChange={setImageUrl}
          />

          {/* Per-Product Page Colour Tone */}
          <AdminProductThemeField
            value={pageTheme}
            productName={name}
            onChange={setPageTheme}
          />

          {/* Core Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-name" className="form-label">
                Product name *
              </label>
              <input
                id="prod-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Monolith Studio"
                className="form-input mt-1.5"
              />
            </div>

            <div>
              <label htmlFor="prod-slug" className="form-label">
                URL slug *
              </label>
              <input
                id="prod-slug"
                type="text"
                required
                maxLength={120}
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugifyProductName(e.target.value));
                }}
                placeholder="monolith-studio"
                className="form-input mt-1.5 font-mono text-xs"
              />
            </div>

            <div>
              <label htmlFor="prod-category" className="form-label">
                Category
              </label>
              <select
                id="prod-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="form-select mt-1.5"
              >
                <option value="websites">Websites</option>
                <option value="mobile-apps">Mobile Apps</option>
                <option value="books">Books</option>
                <option value="printables">Printables</option>
              </select>
            </div>

            <div>
              <label htmlFor="prod-status" className="form-label">
                Visibility status
              </label>
              <select
                id="prod-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="form-select mt-1.5"
              >
                <option value="published">Published (Available)</option>
                <option value="coming_soon">Coming Soon</option>
                <option value="draft">Draft (Hidden from visitors)</option>
                <option value="archived">Archived (Hidden)</option>
              </select>
            </div>

            <div>
              <label htmlFor="prod-price" className="form-label">
                Price <span className="font-normal text-text-muted">(leave blank for Free)</span>
              </label>
              <input
                id="prod-price"
                type="number"
                min="0"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="14900"
                className="form-input mt-1.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="prod-currency" className="form-label">
                  Currency
                </label>
                <input
                  id="prod-currency"
                  type="text"
                  maxLength={8}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  placeholder="INR"
                  className="form-input mt-1.5 uppercase"
                />
              </div>

              <div>
                <label htmlFor="prod-order" className="form-label">
                  Display order
                </label>
                <input
                  id="prod-order"
                  type="number"
                  min="0"
                  max="10000"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="form-input mt-1.5"
                />
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border-subtle bg-surface-primary px-4 py-3">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#FF5500]"
            />
            <div>
              <p className="font-display text-sm font-semibold text-text-primary">
                Feature on Home page
              </p>
              <p className="text-xs text-text-muted">
                The Home page displays up to 3 featured products in the expanding horizontal showcase.
              </p>
            </div>
          </label>

          {/* Descriptions */}
          <div className="space-y-4">
            <div>
              <label htmlFor="prod-short" className="form-label">
                Short description *
              </label>
              <textarea
                id="prod-short"
                rows={2}
                required
                maxLength={400}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="One-line summary shown on product cards."
                className="form-textarea mt-1.5"
              />
            </div>

            <div>
              <label htmlFor="prod-full" className="form-label">
                Full overview description
              </label>
              <textarea
                id="prod-full"
                rows={4}
                maxLength={4000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed overview shown on the product detail page."
                className="form-textarea mt-1.5"
              />
            </div>

            <div>
              <label htmlFor="prod-note" className="form-label">
                Availability note <span className="font-normal text-text-muted">(optional)</span>
              </label>
              <input
                id="prod-note"
                type="text"
                maxLength={500}
                value={availabilityNote}
                onChange={(e) => setAvailabilityNote(e.target.value)}
                placeholder="e.g. Digital & print editions fulfilled via Creatly and Amazon."
                className="form-input mt-1.5"
              />
            </div>
          </div>

          {/* Mobile App Platform Statuses & Direct Installer Uploads */}
          {category === 'mobile-apps' && (
            <div className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prod-android" className="form-label">
                    Android store status
                  </label>
                  <select
                    id="prod-android"
                    value={androidStatus}
                    onChange={(e) => setAndroidStatus(e.target.value as PlatformAvailability)}
                    className="form-select mt-1.5"
                  >
                    <option value="available">Available on Play Store</option>
                    <option value="coming_soon">Coming Soon</option>
                    <option value="unavailable">Not on Play Store / Unavailable</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="prod-ios" className="form-label">
                    iOS store status
                  </label>
                  <select
                    id="prod-ios"
                    value={iosStatus}
                    onChange={(e) => setIosStatus(e.target.value as PlatformAvailability)}
                    className="form-select mt-1.5"
                  >
                    <option value="available">Available on App Store</option>
                    <option value="coming_soon">Coming Soon</option>
                    <option value="unavailable">Not on App Store / Unavailable</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-border-subtle pt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FF5500]">
                  Direct App Downloads (Optional)
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Upload installer files when this app isn&apos;t listed on Google Play or the App Store. Visitors on this app&apos;s page will get a direct Download App button.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3">
                  <AdminAppFileField
                    platform="android"
                    label="Android Installer (APK)"
                    description="Direct download for Android devices."
                    acceptExt=".apk"
                    value={androidApkUrl}
                    onChange={setAndroidApkUrl}
                  />
                  <AdminAppFileField
                    platform="ios"
                    label="iOS Installer (IPA)"
                    description="Direct download for iOS devices."
                    acceptExt=".ipa"
                    value={iosIpaUrl}
                    onChange={setIosIpaUrl}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Included Features */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="form-label">What&apos;s included (features)</span>
              <button
                type="button"
                disabled={features.length >= 20}
                onClick={() => setFeatures((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" /> Add feature
              </button>
            </div>
            {features.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  maxLength={240}
                  value={item}
                  onChange={(e) =>
                    setFeatures((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                  placeholder={`Feature ${idx + 1}`}
                  className="form-input flex-1 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setFeatures((prev) => (prev.length === 1 ? [''] : prev.filter((_, i) => i !== idx)))
                  }
                  aria-label="Remove feature"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Specifications */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="form-label">Specifications</span>
              <button
                type="button"
                disabled={specs.length >= 20}
                onClick={() => setSpecs((prev) => [...prev, { label: '', value: '' }])}
                className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" /> Add spec
              </button>
            </div>
            {specs.map((spec, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-11">
                <input
                  type="text"
                  maxLength={80}
                  value={spec.label}
                  onChange={(e) =>
                    setSpecs((prev) =>
                      prev.map((v, i) => (i === idx ? { ...v, label: e.target.value } : v)),
                    )
                  }
                  placeholder="Label (e.g. Format)"
                  className="form-input text-sm sm:col-span-4"
                />
                <input
                  type="text"
                  maxLength={200}
                  value={spec.value}
                  onChange={(e) =>
                    setSpecs((prev) =>
                      prev.map((v, i) => (i === idx ? { ...v, value: e.target.value } : v)),
                    )
                  }
                  placeholder="Value (e.g. Responsive Web Build)"
                  className="form-input text-sm sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSpecs((prev) =>
                      prev.length === 1 ? [{ label: '', value: '' }] : prev.filter((_, i) => i !== idx),
                    )
                  }
                  aria-label="Remove specification"
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500] sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* External Purchase / Store Links */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="form-label">External purchase &amp; store links</span>
              <button
                type="button"
                disabled={
                  links.length +
                    (category === 'mobile-apps'
                      ? (androidApkUrl.trim() ? 1 : 0) + (iosIpaUrl.trim() ? 1 : 0)
                      : 0) >=
                  10
                }
                onClick={() =>
                  setLinks((prev) => [
                    ...prev,
                    {
                      id: `link-${Date.now()}`,
                      product_id: editingProduct?.id || '',
                      action_type: category === 'websites' ? 'live_demo' : category === 'mobile-apps' ? 'android_download' : 'digital_download',
                      label: '',
                      url: '',
                      platform: category === 'websites' ? 'web' : category === 'mobile-apps' ? 'android' : 'creatly',
                      is_active: true,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" /> Add link
              </button>
            </div>

            {links.length === 0 ? (
              <p className="rounded-xl border border-border-subtle bg-surface-primary px-4 py-3 text-xs text-text-muted">
                No external links added yet. Add Live Demo, Google Play, App Store, Creatly, or Amazon links here.
              </p>
            ) : (
              links.map((link, idx) => (
                <div
                  key={link.id}
                  className="space-y-2.5 rounded-xl border border-border-subtle bg-surface-primary p-3.5"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <select
                      value={link.action_type}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((l, i) =>
                            i === idx ? { ...l, action_type: e.target.value as ProductActionType } : l,
                          ),
                        )
                      }
                      className="form-select text-xs"
                    >
                      {ACTION_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={link.platform}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((l, i) =>
                            i === idx ? { ...l, platform: e.target.value as ProductPlatform } : l,
                          ),
                        )
                      }
                      className="form-select text-xs"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-11">
                    <input
                      type="text"
                      maxLength={100}
                      value={link.label}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, label: e.target.value } : l)),
                        )
                      }
                      placeholder="Button label"
                      className="form-input text-xs sm:col-span-4"
                    />
                    <input
                      type="url"
                      maxLength={1000}
                      value={link.url}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, url: e.target.value } : l)),
                        )
                      }
                      placeholder="https://..."
                      className="form-input text-xs sm:col-span-6"
                    />
                    <button
                      type="button"
                      onClick={() => setLinks((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove link"
                      className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500] sm:col-span-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
            </>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border-subtle bg-bg-primary px-6 py-4">
          <button type="button" onClick={onClose} className="btn-outline px-5">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary px-6">
            {saving ? 'Saving...' : editingProduct ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </form>
    </div>
  );
}
