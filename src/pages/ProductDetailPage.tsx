import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ExternalLink,
  Smartphone,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductPreview } from '../components/ProductPreview.tsx';
import { Seo } from '../components/Seo.tsx';
import { WebsiteEnquiryModal } from '../components/WebsiteEnquiryModal.tsx';
import {
  categoryLabels,
  formatPrice,
  isSafeExternalUrl,
} from '../data/sampleProducts.ts';
import { siteConfig } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';
import type { Product, ProductDetailApiResponse } from '../types/studio.ts';

interface ProductDetailPageProps {
  slug: string;
}

export function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<'overview' | 'sheets'>('overview');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setLoadError(null);
    setPreviewTab('overview');

    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (res.status === 404) {
          if (active) {
            setProduct(null);
            setRelated([]);
            setNotFound(true);
          }
          return null;
        }
        const data = (await res.json().catch(() => null)) as
          | (ProductDetailApiResponse & { error?: string })
          | null;
        if (!res.ok) {
          throw new Error(data?.error || 'Unable to load product details right now.');
        }
        return data;
      })
      .then((data) => {
        if (!active || !data) return;
        setProduct(data.product || null);
        setRelated(Array.isArray(data.related) ? data.related : []);
      })
      .catch((err) => {
        if (!active) return;
        setProduct(null);
        setRelated([]);
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load product details right now.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const structuredData = useMemo(() => {
    if (!product || product.is_sample) return null;
    const data: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.short_description,
      category: categoryLabels[product.category],
      url: `${siteConfig.siteUrl}/products/${product.slug}`,
    };
    if (product.price !== null) {
      data.offers = {
        '@type': 'Offer',
        price: product.price,
        priceCurrency: product.currency || 'INR',
        availability:
          product.status === 'coming_soon'
            ? 'https://schema.org/PreOrder'
            : 'https://schema.org/InStock',
      };
    }
    return data;
  }, [product]);

  if (loading) {
    return (
      <div className="container-studio py-16 md:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-[4/3] animate-pulse rounded-2xl bg-surface-elevated lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <div className="h-4 w-32 animate-pulse rounded bg-surface-elevated" />
            <div className="h-9 w-64 animate-pulse rounded bg-surface-elevated" />
            <div className="h-24 w-full animate-pulse rounded bg-surface-elevated" />
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container-studio py-20">
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border border-error/35 bg-[var(--status-error-bg)] p-8 text-center"
        >
          <AlertCircle className="mx-auto h-9 w-9 text-error" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-text-primary">
            Unable to load product
          </h1>
          <p className="mt-2 text-sm text-text-secondary">{loadError}</p>
          <Link to="/products" className="btn-secondary mt-6">
            <ArrowLeft className="h-4 w-4" />
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="container-studio py-24 text-center">
        <p className="eyebrow-label">Not found</p>
        <h1 className="mt-3 page-heading">Product not found</h1>
        <p className="mx-auto mt-3 max-w-md text-text-secondary">
          This listing may have been moved or is not currently published.
        </p>
        <div className="mt-8">
          <Link to="/products" className="btn-primary">
            <ArrowLeft className="h-4 w-4" />
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const categoryLabel = categoryLabels[product.category];
  const priceLabel = formatPrice(product.price, product.currency);
  const safeLinks = product.links.filter((l) => l.is_active && isSafeExternalUrl(l.url));

  const liveDemoLink = safeLinks.find((l) => l.action_type === 'live_demo');
  const androidLink = safeLinks.find((l) => l.action_type === 'android_download');
  const iosLink = safeLinks.find((l) => l.action_type === 'ios_download');
  const digitalEditionLink = safeLinks.find((l) => l.action_type === 'digital_edition');
  const physicalEditionLink = safeLinks.find((l) => l.action_type === 'physical_edition');
  const digitalDownloadLink = safeLinks.find((l) => l.action_type === 'digital_download');

  const badgeClass = product.is_sample
    ? 'status-badge status-badge-sample'
    : product.status === 'coming_soon'
      ? 'status-badge status-badge-soon'
      : 'status-badge status-badge-available';

  const badgeLabel = product.is_sample
    ? 'Sample Listing'
    : product.status === 'coming_soon'
      ? 'Coming Soon'
      : 'Available';

  return (
    <div className="py-10 md:py-16">
      <Seo
        title={`${product.name} — Curve Studio`}
        description={product.short_description}
        path={`/products/${product.slug}`}
        type="product"
        structuredData={structuredData}
      />

      <div className="container-studio">
        <Link
          to={`/products?category=${product.category}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-brand-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {categoryLabel}
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: preview + description + features */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[20px] border border-border-subtle bg-surface-primary">
              {product.category === 'printables' && previewTab === 'sheets' ? (
                <div className="grid aspect-[4/3] grid-cols-2 gap-4 bg-bg-secondary p-6 sm:p-10">
                  <div className="flex flex-col justify-between rounded-xl border border-border-default bg-surface-elevated p-4">
                    <div>
                      <div className="text-[11px] font-medium text-brand-accent">
                        Sheet 01 · Weekly Overview
                      </div>
                      <div className="mt-3 space-y-2">
                        <div className="h-2 w-2/3 rounded bg-border-default" />
                        <div className="h-2 w-full rounded bg-border-subtle" />
                        <div className="h-2 w-5/6 rounded bg-border-subtle" />
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <div className="h-12 rounded-lg border border-border-subtle bg-bg-secondary" />
                        <div className="h-12 rounded-lg border border-border-subtle bg-bg-secondary" />
                      </div>
                    </div>
                    <div className="text-[10px] text-text-muted">Layout preview</div>
                  </div>
                  <div className="flex flex-col justify-between rounded-xl border border-border-default bg-surface-elevated p-4">
                    <div>
                      <div className="text-[11px] font-medium text-brand-accent">
                        Sheet 02 · Dot Grid Notes
                      </div>
                      <div className="preview-dot-grid mt-3 h-28 rounded-lg border border-border-subtle bg-bg-secondary" />
                    </div>
                    <div className="text-[10px] text-text-muted">A4 / US Letter</div>
                  </div>
                </div>
              ) : (
                <ProductPreview product={product} className="aspect-[4/3]" />
              )}
            </div>

            {product.category === 'printables' && (
              <div className="mt-4 inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-bg-secondary p-1">
                <button
                  type="button"
                  onClick={() => setPreviewTab('overview')}
                  className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
                    previewTab === 'overview'
                      ? 'bg-brand-primary text-on-brand'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Kit preview
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('sheets')}
                  className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
                    previewTab === 'sheets'
                      ? 'bg-brand-primary text-on-brand'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Inside sheet layout
                </button>
              </div>
            )}

            <div className="mt-10 space-y-10">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-tight text-text-primary">
                  Overview
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-text-secondary md:text-base">
                  {product.description}
                </p>
              </div>

              {product.features.length > 0 && (
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-tight text-text-primary">
                    What&apos;s included
                  </h2>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {product.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-text-secondary"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Right: Action & specifications panel */}
          <aside className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="surface-card p-6 md:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-brand-accent">{categoryLabel}</span>
                <span className={badgeClass}>{badgeLabel}</span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text-primary">
                {product.name}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                {product.short_description}
              </p>

              <div className="mt-6 flex items-baseline justify-between border-y border-border-subtle py-4">
                <span className="text-sm text-text-muted">Listing price</span>
                <span className="font-display text-2xl font-semibold text-text-primary tabular-nums">
                  {priceLabel}
                </span>
              </div>

              <div className="mt-6 space-y-3">
                {product.category === 'websites' && (
                  <>
                    {liveDemoLink ? (
                      <a
                        href={liveDemoLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline w-full min-h-[48px]"
                      >
                        {liveDemoLink.label || 'View Live Website'}
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    ) : (
                      <div className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-subtle bg-bg-secondary px-5 text-sm text-text-muted">
                        Live preview URL pending publication
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setEnquiryOpen(true)}
                      className="btn-primary w-full min-h-[48px]"
                    >
                      Interested in Buying
                    </button>
                  </>
                )}

                {product.category === 'mobile-apps' && (
                  <>
                    {product.android_status === 'available' && androidLink ? (
                      <a
                        href={androidLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary w-full min-h-[48px]"
                      >
                        <Smartphone className="h-4 w-4" />
                        {androidLink.label || 'Get it on Google Play'}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <div className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-subtle bg-bg-secondary px-5 text-sm text-text-muted">
                        Android ·{' '}
                        {product.android_status === 'unavailable'
                          ? 'Unavailable'
                          : 'Coming Soon'}
                      </div>
                    )}

                    {product.ios_status === 'available' && iosLink ? (
                      <a
                        href={iosLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline w-full min-h-[48px]"
                      >
                        <Smartphone className="h-4 w-4" />
                        {iosLink.label || 'Download on App Store'}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <div className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-subtle bg-bg-secondary px-5 text-sm text-text-muted">
                        iOS ·{' '}
                        {product.ios_status === 'unavailable'
                          ? 'Unavailable'
                          : 'Coming Soon'}
                      </div>
                    )}
                  </>
                )}

                {product.category === 'books' && (
                  <>
                    {digitalEditionLink ? (
                      <a
                        href={digitalEditionLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary w-full min-h-[48px]"
                      >
                        {digitalEditionLink.label || 'Digital Edition — Creatly'}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <div className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-subtle bg-bg-secondary px-5 text-sm text-text-muted">
                        Digital Edition (Creatly) · Coming Soon
                      </div>
                    )}

                    {physicalEditionLink ? (
                      <a
                        href={physicalEditionLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline w-full min-h-[48px]"
                      >
                        {physicalEditionLink.label || 'Physical Edition — Amazon'}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <div className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-subtle bg-bg-secondary px-5 text-sm text-text-muted">
                        Physical Edition (Amazon) · Coming Soon
                      </div>
                    )}
                    <p className="pt-1 text-xs leading-relaxed text-text-muted">
                      {siteConfig.externalPlatforms.creatlyNote}{' '}
                      {siteConfig.externalPlatforms.amazonNote}
                    </p>
                  </>
                )}

                {product.category === 'printables' && (
                  <>
                    {digitalDownloadLink ? (
                      <a
                        href={digitalDownloadLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary w-full min-h-[48px]"
                      >
                        {digitalDownloadLink.label || 'Digital Purchase — Creatly'}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <div className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-subtle bg-bg-secondary px-5 text-sm text-text-muted">
                        Digital Download (Creatly) · Coming Soon
                      </div>
                    )}
                    <p className="pt-1 text-xs leading-relaxed text-text-muted">
                      {siteConfig.externalPlatforms.creatlyNote}
                    </p>
                  </>
                )}
              </div>

              {product.availability_note && (
                <p className="mt-5 rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 text-xs leading-relaxed text-text-secondary">
                  {product.availability_note}
                </p>
              )}

              {product.specs.length > 0 && (
                <dl className="mt-6 divide-y divide-border-subtle border-t border-border-subtle text-sm">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-start justify-between gap-4 py-3"
                    >
                      <dt className="text-text-muted">{spec.label}</dt>
                      <dd className="text-right font-medium text-text-primary">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </aside>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-border-subtle pt-14">
            <h2 className="section-heading">Related products</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {product.category === 'websites' && (
        <WebsiteEnquiryModal
          product={product}
          open={enquiryOpen}
          onClose={() => setEnquiryOpen(false)}
        />
      )}
    </div>
  );
}
