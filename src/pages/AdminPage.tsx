import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Star,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminEmailCard } from '../components/admin/AdminEmailCard.tsx';
import { AdminImageField } from '../components/admin/AdminImageField.tsx';
import { AdminPageContentEditor } from '../components/admin/AdminPageContentEditor.tsx';
import { AdminProductEditor } from '../components/admin/AdminProductEditor.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Seo } from '../components/Seo.tsx';
import { categoryLabels, formatPrice } from '../data/sampleProducts.ts';
import { useAuth } from '../lib/AuthContext.tsx';
import {
  createProductInFirestore,
  deleteProductInFirestore,
  fetchAllProductsForAdmin,
  saveSiteConfig,
  saveSitePages,
  seedSampleProductsToFirestore,
  updateProductInFirestore,
  type ProductInput,
} from '../lib/firebaseServices.ts';
import type { AllPagesContent } from '../lib/pageContentDefaults.ts';
import { Link } from '../lib/router.tsx';
import { useSiteContent } from '../lib/SiteContentContext.tsx';
import {
  DEFAULT_REMOTE_SITE_CONFIG,
  DEFAULT_SITE_IMAGES,
  DEFAULT_TEAM_MEMBERS,
  DEFAULT_TUNNEL_TILES,
  type RemoteSiteConfig,
} from '../lib/siteDefaults.ts';
import type { Product } from '../types/studio.ts';

type AdminTab = 'products' | 'pages' | 'images' | 'info';

export function AdminPage() {
  const { user, authReady, isOwner, signingIn, signInError, signInWithGoogle, signOutUser } =
    useAuth();
  const {
    siteConfig,
    sitePages,
    refreshSiteContent,
    setLocalSiteConfig,
    setLocalSitePages,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorInitialTab, setEditorInitialTab] = useState<'core' | 'app-page'>('core');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Editable draft of site-wide images, team portraits, tunnel tiles, and studio info
  const [draftConfig, setDraftConfig] = useState<RemoteSiteConfig>(siteConfig);
  const [savingConfig, setSavingConfig] = useState(false);

  // Editable draft of section-by-section page content for all 6 pages
  const [draftPages, setDraftPages] = useState<AllPagesContent>(sitePages);
  const [savingPages, setSavingPages] = useState(false);

  const [toast, setToast] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

  const showToast = useCallback((kind: 'success' | 'error', message: string) => {
    setToast({ kind, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  }, []);

  useEffect(() => {
    setDraftConfig(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    setDraftPages(sitePages);
  }, [sitePages]);

  const loadAdminProducts = useCallback(async () => {
    if (!isOwner) return;
    setLoadingProducts(true);
    try {
      const list = await fetchAllProductsForAdmin();
      setAdminProducts(list);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to load products.');
    } finally {
      setLoadingProducts(false);
    }
  }, [isOwner, showToast]);

  useEffect(() => {
    if (isOwner) {
      void loadAdminProducts();
    }
  }, [isOwner, loadAdminProducts]);

  // ---------------------------------------------------------------------------
  // Product Actions
  // ---------------------------------------------------------------------------
  const handleSaveProduct = async (input: ProductInput, existingId: string | null) => {
    setSavingProduct(true);
    try {
      if (existingId) {
        await updateProductInFirestore(existingId, input);
        showToast('success', `Updated "${input.name}".`);
      } else {
        await createProductInFirestore(input);
        showToast('success', `Added "${input.name}" to your catalogue.`);
      }
      await Promise.all([loadAdminProducts(), refreshSiteContent()]);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    try {
      await updateProductInFirestore(product.id, {
        ...product,
        featured: !product.featured,
      });
      showToast(
        'success',
        !product.featured
          ? `"${product.name}" marked as Featured.`
          : `"${product.name}" removed from Featured.`,
      );
      await Promise.all([loadAdminProducts(), refreshSiteContent()]);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not update product.');
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    try {
      await deleteProductInFirestore(id);
      setConfirmDeleteId(null);
      showToast('success', `Deleted "${name}".`);
      await Promise.all([loadAdminProducts(), refreshSiteContent()]);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not delete product.');
    }
  };

  const handleSeedSamples = async () => {
    setSeeding(true);
    try {
      const added = await seedSampleProductsToFirestore();
      await Promise.all([loadAdminProducts(), refreshSiteContent()]);
      showToast(
        'success',
        added > 0
          ? `Imported ${added} products into your live database. You can now edit or replace any of them.`
          : 'All sample products are already imported.',
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to import products.');
    } finally {
      setSeeding(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Site Images & Content Save
  // ---------------------------------------------------------------------------
  const handleSaveConfig = async () => {
    setSavingConfig(true);
    try {
      await saveSiteConfig(draftConfig);
      setLocalSiteConfig(draftConfig);
      await refreshSiteContent();
      showToast('success', 'Website images and studio details saved live.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to save website settings.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSavePages = async () => {
    setSavingPages(true);
    try {
      await saveSitePages(draftPages);
      setLocalSitePages(draftPages);
      await refreshSiteContent();
      showToast('success', 'Page content saved and published live.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to save page content.');
    } finally {
      setSavingPages(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Auth Readiness & Strict Owner-Only Gates
  // ---------------------------------------------------------------------------
  if (!authReady) {
    return (
      <section className="container-studio flex min-h-[65vh] items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border-default border-t-[#FF5500]" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container-studio flex min-h-[72vh] items-center justify-center py-20">
        <Seo title="Private Area — Curve Studio" description="Restricted studio owner access." path="/admin" />
        <div className="w-full max-w-md rounded-[24px] border border-border-default bg-surface-primary p-8 text-center shadow-xl sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FF5500]/40 bg-[#FF5500]/10 text-[#FF5500]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-text-primary">
            Owner access only
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
            This private area is locked exclusively for the Curve Studio owner. Sign in with your
            verified owner Google account to manage products, images, and site details.
          </p>

          {signInError && (
            <div role="alert" className="mt-5 rounded-xl border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-xs text-text-primary">
              {signInError}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void signInWithGoogle()}
            className="btn-primary mt-7 min-h-[48px] w-full"
          >
            {signingIn ? 'Opening sign in...' : 'Sign in with Google'}
          </button>

          <Link
            to="/"
            className="mt-5 inline-block text-xs text-text-muted transition-colors hover:text-text-primary"
          >
            Return to website
          </Link>
        </div>
      </section>
    );
  }

  if (!isOwner) {
    return (
      <section className="container-studio flex min-h-[72vh] items-center justify-center py-20">
        <Seo title="Access Denied — Curve Studio" description="Restricted studio owner access." path="/admin" />
        <div className="w-full max-w-md rounded-[24px] border border-[#FF5500]/60 bg-surface-primary p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF5500]/15 text-[#FF5500]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-text-primary">
            Access denied
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
            Signed in as <span className="font-semibold text-text-primary">{user.email}</span>,
            which is not authorized to access the Curve Studio admin panel.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => void signOutUser()} className="btn-primary flex-1">
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
            <Link to="/" className="btn-outline flex-1">
              Return home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // Verified Owner Admin Dashboard
  // ---------------------------------------------------------------------------
  const publishedCount = adminProducts.filter((p) => p.status === 'published').length;
  const featuredCount = adminProducts.filter((p) => p.featured).length;

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-8 md:pt-12">
      <Seo title="Admin Panel — Curve Studio" description="Owner-only Curve Studio management panel." path="/admin" />

      <div className="container-studio space-y-8">
        {/* Top Owner Header */}
        <header className="flex flex-col gap-5 border-b border-border-subtle pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FF5500]">
              Owner Dashboard · {user.email}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-text-primary sm:text-4xl">
              Curve Studio Admin
            </h1>
            <p className="mt-1.5 text-sm text-text-secondary">
              Add or edit products, swap images across the website, and update studio information.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/" className="btn-outline min-h-[40px] px-4 text-xs">
              <ExternalLink className="h-3.5 w-3.5" />
              View live site
            </Link>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="btn-outline min-h-[40px] px-4 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </header>

        {/* Live Feedback Banner */}
        {toast && (
          <div
            role="status"
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
              toast.kind === 'success'
                ? 'border-border-default bg-surface-primary text-text-primary'
                : 'border-[#FF5500] bg-[#FF5500]/12 text-text-primary'
            }`}
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF5500]" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#FF5500]" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            onClick={() => setActiveTab('products')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 font-display text-sm font-semibold transition-colors ${
              activeTab === 'products'
                ? 'bg-[#FF5500] text-[#000000]'
                : 'border border-border-subtle bg-surface-primary text-text-secondary hover:border-[#FF5500] hover:text-text-primary'
            }`}
          >
            <Package className="h-4 w-4" />
            Products ({adminProducts.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pages'}
            onClick={() => setActiveTab('pages')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 font-display text-sm font-semibold transition-colors ${
              activeTab === 'pages'
                ? 'bg-[#FF5500] text-[#000000]'
                : 'border border-border-subtle bg-surface-primary text-text-secondary hover:border-[#FF5500] hover:text-text-primary'
            }`}
          >
            <Layers className="h-4 w-4" />
            Page Content
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'images'}
            onClick={() => setActiveTab('images')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 font-display text-sm font-semibold transition-colors ${
              activeTab === 'images'
                ? 'bg-[#FF5500] text-[#000000]'
                : 'border border-border-subtle bg-surface-primary text-text-secondary hover:border-[#FF5500] hover:text-text-primary'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            Website Images
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'info'}
            onClick={() => setActiveTab('info')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 font-display text-sm font-semibold transition-colors ${
              activeTab === 'info'
                ? 'bg-[#FF5500] text-[#000000]'
                : 'border border-border-subtle bg-surface-primary text-text-secondary hover:border-[#FF5500] hover:text-text-primary'
            }`}
          >
            <FileText className="h-4 w-4" />
            Studio Info &amp; Links
          </button>
        </div>

        {/* ================================================================= */}
        {/* TAB 1: PRODUCTS CRUD                                              */}
        {/* ================================================================= */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-border-subtle bg-surface-primary p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  Total in database
                </p>
                <p className="mt-2 font-display text-3xl font-semibold text-text-primary tabular-nums">
                  {adminProducts.length}
                </p>
              </div>
              <div className="rounded-2xl border border-border-subtle bg-surface-primary p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  Published live
                </p>
                <p className="mt-2 font-display text-3xl font-semibold text-text-primary tabular-nums">
                  {publishedCount}
                </p>
              </div>
              <div className="rounded-2xl border border-border-subtle bg-surface-primary p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  Featured on Home (max 3 shown)
                </p>
                <p className="mt-2 font-display text-3xl font-semibold text-[#FF5500] tabular-nums">
                  {featuredCount}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-text-primary">
                Catalogue items
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {adminProducts.length < 8 && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeedSamples()}
                    className="btn-outline min-h-[42px] px-4 text-xs"
                  >
                    <Database className="h-4 w-4" />
                    {seeding ? 'Importing...' : 'Import starter products'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setEditorInitialTab('core');
                    setEditorOpen(true);
                  }}
                  className="btn-primary min-h-[42px] px-5 text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add product
                </button>
              </div>
            </div>

            {loadingProducts ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-64 animate-pulse rounded-2xl border border-border-subtle bg-surface-primary" />
                ))}
              </div>
            ) : adminProducts.length === 0 ? (
              <div className="rounded-2xl border border-border-default bg-surface-primary px-6 py-16 text-center">
                <Package className="mx-auto h-10 w-10 text-[#FF5500]" />
                <h3 className="mt-4 font-display text-xl font-semibold text-text-primary">
                  Your live product database is empty
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
                  Add your first product manually, or import the 8 starter products so you can edit
                  their images, prices, descriptions, and store links right away.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setEditorInitialTab('core');
                      setEditorOpen(true);
                    }}
                    className="btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    Add first product
                  </button>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeedSamples()}
                    className="btn-outline"
                  >
                    <Database className="h-4 w-4" />
                    {seeding ? 'Importing...' : 'Import starter products'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {adminProducts.map((product) => (
                  <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-primary transition-colors hover:border-[#FF5500]/60"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-bg-secondary">
                      {product.image_url ? (
                        <SafeImage
                          src={product.image_url}
                          alt={product.name}
                          fallbackLabel={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-text-muted">
                          No cover image
                        </div>
                      )}
                      <span
                        className={`absolute left-3 top-3 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${
                          product.status === 'published'
                            ? 'bg-[#FF5500] text-[#000000]'
                            : 'bg-[#000000]/80 text-[#FFFFFF]'
                        }`}
                      >
                        {product.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#FF5500]">
                            {categoryLabels[product.category]} · #{product.sort_order}
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-text-primary">
                            {product.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleToggleFeatured(product)}
                          title={product.featured ? 'Remove from featured' : 'Mark as featured'}
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                            product.featured
                              ? 'border-[#FF5500] bg-[#FF5500] text-[#000000]'
                              : 'border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500]'
                          }`}
                        >
                          <Star className="h-4 w-4" fill={product.featured ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-text-secondary">
                        {product.short_description}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-4">
                        <span className="font-mono text-sm font-semibold text-text-primary tabular-nums">
                          {formatPrice(product.price, product.currency)}
                        </span>

                        {confirmDeleteId === product.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteProduct(product.id, product.name)}
                              className="rounded-lg bg-[#FF5500] px-2.5 py-1.5 font-display text-xs font-semibold text-[#000000]"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs text-text-secondary"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {product.category === 'mobile-apps' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setEditorInitialTab('app-page');
                                  setEditorOpen(true);
                                }}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FF5500]/60 px-2.5 text-xs font-medium text-[#FF5500] hover:bg-[#FF5500] hover:text-[#000000]"
                              >
                                <Layers className="h-3 w-3" /> App Page
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(product);
                                setEditorInitialTab('core');
                                setEditorOpen(true);
                              }}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-default px-3 text-xs font-medium text-text-primary hover:border-[#FF5500] hover:text-[#FF5500]"
                            >
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`Delete ${product.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: PAGE CONTENT (SECTION BY SECTION FOR ALL 6 PAGES)          */}
        {/* ================================================================= */}
        {activeTab === 'pages' && (
          <AdminPageContentEditor
            draftPages={draftPages}
            saving={savingPages}
            onChange={setDraftPages}
            onSave={handleSavePages}
          />
        )}

        {/* ================================================================= */}
        {/* TAB 3: WEBSITE-WIDE IMAGES (CORE + TEAM + 3D TUNNEL)              */}
        {/* ================================================================= */}
        {activeTab === 'images' && (
          <div className="space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF5500]/40 bg-surface-primary p-4">
              <p className="text-sm text-text-secondary">
                Change any image below and click <strong className="text-text-primary">Save all images</strong> to publish instantly across the site.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      images: DEFAULT_SITE_IMAGES,
                      teamMembers: DEFAULT_TEAM_MEMBERS,
                      tunnelTiles: DEFAULT_TUNNEL_TILES,
                    }))
                  }
                  className="btn-outline min-h-[40px] px-4 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore defaults
                </button>
                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={() => void handleSaveConfig()}
                  className="btn-primary min-h-[40px] px-5 text-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingConfig ? 'Saving...' : 'Save all images'}
                </button>
              </div>
            </div>

            {/* Core Brand & Feature Images */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-text-primary">
                Core website &amp; brand images
              </h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <AdminImageField
                  label="Home Page — About Spotlight"
                  description="Displayed next to 'Built by designers who ship.' on the homepage."
                  value={draftConfig.images.homeAboutSpotlight}
                  defaultValue={DEFAULT_SITE_IMAGES.homeAboutSpotlight}
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      images: { ...prev.images, homeAboutSpotlight: url },
                    }))
                  }
                />
                <AdminImageField
                  label="About Page — Story Image"
                  description="Large showcase photo beside 'A studio that also ships its own products'."
                  value={draftConfig.images.aboutStory}
                  defaultValue={DEFAULT_SITE_IMAGES.aboutStory}
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      images: { ...prev.images, aboutStory: url },
                    }))
                  }
                />
                <AdminImageField
                  label="Official Brand Logo"
                  description="Shown in the Navbar and Footer across every page."
                  value={draftConfig.images.brandLogo}
                  defaultValue={DEFAULT_SITE_IMAGES.brandLogo}
                  aspectClass="aspect-square"
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      images: { ...prev.images, brandLogo: url },
                    }))
                  }
                />
                <AdminImageField
                  label="Featured App Icon"
                  description="App icon featured in your showcase and tunnel tiles."
                  value={draftConfig.images.featuredAppIcon}
                  defaultValue={DEFAULT_SITE_IMAGES.featuredAppIcon}
                  aspectClass="aspect-square"
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      images: { ...prev.images, featuredAppIcon: url },
                    }))
                  }
                />
              </div>
            </section>

            {/* About Page — Team Portraits */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-text-primary">
                    About Page — Our Team portraits
                  </h2>
                  <p className="text-xs text-text-muted">
                    Swap portrait photos, roles, and descriptions shown in the expanding Team accordion.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={draftConfig.teamMembers.length >= 12}
                  onClick={() =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      teamMembers: [
                        ...prev.teamMembers,
                        {
                          id: `member-${Date.now()}`,
                          number: String(prev.teamMembers.length + 1).padStart(2, '0'),
                          role: 'New Role',
                          shortRole: 'Role',
                          summary: 'Add role description.',
                          image: DEFAULT_SITE_IMAGES.homeAboutSpotlight,
                        },
                      ],
                    }))
                  }
                  className="btn-outline min-h-[38px] px-4 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" /> Add role
                </button>
              </div>

              <div className="space-y-4">
                {draftConfig.teamMembers.map((member, idx) => (
                  <div
                    key={member.id}
                    className="rounded-2xl border border-border-subtle bg-surface-primary p-5"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#FF5500]">
                        {String(idx + 1).padStart(2, '0')} · {member.role || 'Team Role'}
                      </span>
                      {draftConfig.teamMembers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              teamMembers: prev.teamMembers.filter((_, i) => i !== idx),
                            }))
                          }
                          className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#FF5500]"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div className="lg:col-span-6">
                        <AdminImageField
                          label={`${member.role || 'Team'} portrait`}
                          value={member.image}
                          defaultValue={DEFAULT_TEAM_MEMBERS[idx]?.image}
                          aspectClass="aspect-[3/4]"
                          onChange={(url) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              teamMembers: prev.teamMembers.map((m, i) =>
                                i === idx ? { ...m, image: url } : m,
                              ),
                            }))
                          }
                        />
                      </div>

                      <div className="space-y-3 lg:col-span-6">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="form-label text-xs">Full role title</label>
                            <input
                              type="text"
                              maxLength={80}
                              value={member.role}
                              onChange={(e) =>
                                setDraftConfig((prev) => ({
                                  ...prev,
                                  teamMembers: prev.teamMembers.map((m, i) =>
                                    i === idx ? { ...m, role: e.target.value } : m,
                                  ),
                                }))
                              }
                              className="form-input mt-1 text-sm"
                            />
                          </div>
                          <div>
                            <label className="form-label text-xs">Short vertical label</label>
                            <input
                              type="text"
                              maxLength={32}
                              value={member.shortRole}
                              onChange={(e) =>
                                setDraftConfig((prev) => ({
                                  ...prev,
                                  teamMembers: prev.teamMembers.map((m, i) =>
                                    i === idx ? { ...m, shortRole: e.target.value } : m,
                                  ),
                                }))
                              }
                              className="form-input mt-1 text-sm"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="form-label text-xs">Role summary</label>
                          <textarea
                            rows={3}
                            maxLength={280}
                            value={member.summary}
                            onChange={(e) =>
                              setDraftConfig((prev) => ({
                                ...prev,
                                teamMembers: prev.teamMembers.map((m, i) =>
                                  i === idx ? { ...m, summary: e.target.value } : m,
                                ),
                              }))
                            }
                            className="form-textarea mt-1 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Products Page — 3D Tunnel Hero Tiles */}
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-text-primary">
                  Products Page — 3D Tunnel wall images (16 slots)
                </h2>
                <p className="text-xs text-text-muted">
                  These images float along the ceiling, floor, left, and right walls of your Products 3D perspective tunnel.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {draftConfig.tunnelTiles.map((tile, idx) => (
                  <AdminImageField
                    key={tile.id}
                    label={`Tunnel slot ${idx + 1} · ${tile.label}`}
                    description={
                      idx < 4
                        ? 'Ceiling wall'
                        : idx < 8
                          ? 'Floor wall'
                          : idx < 12
                            ? 'Left wall'
                            : 'Right wall'
                    }
                    value={tile.src}
                    defaultValue={DEFAULT_TUNNEL_TILES[idx]?.src}
                    onChange={(url) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        tunnelTiles: prev.tunnelTiles.map((t, i) =>
                          i === idx ? { ...t, src: url } : t,
                        ),
                      }))
                    }
                  />
                ))}
              </div>
            </section>

            {/* Bottom Save Bar */}
            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingConfig}
                onClick={() => void handleSaveConfig()}
                className="btn-primary min-h-[46px] px-7"
              >
                <Save className="h-4 w-4" />
                {savingConfig ? 'Saving...' : 'Save all images'}
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: STUDIO INFO, COPY & CONTACT LINKS                          */}
        {/* ================================================================= */}
        {activeTab === 'info' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF5500]/40 bg-surface-primary p-4">
              <p className="text-sm text-text-secondary">
                Update homepage headlines, contact details, social links, and platform notes.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      content: DEFAULT_REMOTE_SITE_CONFIG.content,
                    }))
                  }
                  className="btn-outline min-h-[40px] px-4 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore defaults
                </button>
                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={() => void handleSaveConfig()}
                  className="btn-primary min-h-[40px] px-5 text-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingConfig ? 'Saving...' : 'Save details'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface-primary p-6">
                <h2 className="font-display text-lg font-semibold text-text-primary">
                  Brand Identity
                </h2>
                <div>
                  <label className="form-label text-xs">Brand name</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={draftConfig.content.brandName}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        content: { ...prev.content, brandName: e.target.value },
                      }))
                    }
                    className="form-input mt-1"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Domain</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={draftConfig.content.domain}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        content: { ...prev.content, domain: e.target.value },
                      }))
                    }
                    className="form-input mt-1"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Footer tagline</label>
                  <textarea
                    rows={3}
                    maxLength={200}
                    value={draftConfig.content.tagline}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        content: { ...prev.content, tagline: e.target.value },
                      }))
                    }
                    className="form-textarea mt-1"
                  />
                </div>
                <div className="rounded-xl border border-[#FF5500]/30 bg-bg-secondary/60 p-4 text-xs leading-relaxed text-text-secondary">
                  Looking to edit headlines, section copy, FAQ items, process steps, services, or
                  policy text? Open the{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('pages')}
                    className="font-semibold text-[#FF5500] underline-offset-2 hover:underline"
                  >
                    Page Content
                  </button>{' '}
                  tab to edit every page section by section.
                </div>
              </section>

              <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface-primary p-6">
                <h2 className="font-display text-lg font-semibold text-text-primary">
                  Contact, Social &amp; Platform Notes
                </h2>
                <div>
                  <label className="form-label text-xs">Contact email</label>
                  <input
                    type="email"
                    maxLength={160}
                    value={draftConfig.content.contactEmail}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        content: { ...prev.content, contactEmail: e.target.value },
                      }))
                    }
                    placeholder="hello@curvestudio.in"
                    className="form-input mt-1"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Phone number</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draftConfig.content.contactPhone}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        content: { ...prev.content, contactPhone: e.target.value },
                      }))
                    }
                    placeholder="+91 ..."
                    className="form-input mt-1"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">WhatsApp link (https://)</label>
                  <input
                    type="url"
                    maxLength={1000}
                    value={draftConfig.content.whatsappUrl}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        content: { ...prev.content, whatsappUrl: e.target.value },
                      }))
                    }
                    placeholder="https://wa.me/..."
                    className="form-input mt-1"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="form-label text-xs">Instagram URL</label>
                    <input
                      type="url"
                      maxLength={1000}
                      value={draftConfig.content.instagramUrl}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          content: { ...prev.content, instagramUrl: e.target.value },
                        }))
                      }
                      placeholder="https://..."
                      className="form-input mt-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">LinkedIn URL</label>
                    <input
                      type="url"
                      maxLength={1000}
                      value={draftConfig.content.linkedinUrl}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          content: { ...prev.content, linkedinUrl: e.target.value },
                        }))
                      }
                      placeholder="https://..."
                      className="form-input mt-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="form-label text-xs">X URL</label>
                    <input
                      type="url"
                      maxLength={1000}
                      value={draftConfig.content.xUrl}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          content: { ...prev.content, xUrl: e.target.value },
                        }))
                      }
                      placeholder="https://..."
                      className="form-input mt-1 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label text-xs">Creatly fulfillment note</label>
                  <input
                    type="text"
                    maxLength={300}
                    value={draftConfig.content.creatlyNote}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        content: { ...prev.content, creatlyNote: e.target.value },
                      }))
                    }
                    className="form-input mt-1 text-xs"
                  />
                </div>
                <div>
                  <label className="form-label text-xs">Amazon fulfillment note</label>
                  <input
                    type="text"
                    maxLength={300}
                    value={draftConfig.content.amazonNote}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        content: { ...prev.content, amazonNote: e.target.value },
                      }))
                    }
                    className="form-input mt-1 text-xs"
                  />
                </div>
              </section>
            </div>

            <AdminEmailCard />
          </div>
        )}
      </div>

      {/* Product Add/Edit Modal */}
      <AdminProductEditor
        open={editorOpen}
        editingProduct={editingProduct}
        initialTab={editorInitialTab}
        saving={savingProduct}
        onClose={() => {
          setEditorOpen(false);
          setEditingProduct(null);
          setEditorInitialTab('core');
        }}
        onSave={handleSaveProduct}
      />
    </div>
  );
}
