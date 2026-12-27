import { AlertCircle, ArrowUpRight, LayoutGrid, List, RefreshCw, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductPreview } from '../components/ProductPreview.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { Seo } from '../components/Seo.tsx';
import { categoryLabels, formatPrice } from '../data/sampleProducts.ts';
import { Link, useRouter } from '../lib/router.tsx';
import type { Product, ProductCategory, ProductsApiResponse } from '../types/studio.ts';

type FilterValue = 'all' | ProductCategory;
type ViewMode = 'grid' | 'list';

const filters: Array<{ label: string; value: FilterValue }> = [
  { label: 'All', value: 'all' },
  { label: 'Websites', value: 'websites' },
  { label: 'Mobile Apps', value: 'mobile-apps' },
  { label: 'Books', value: 'books' },
  { label: 'Printables', value: 'printables' },
];

export function ProductsPage() {
  const { search, navigate } = useRouter();
  const initialCategory = useMemo<FilterValue>(() => {
    const param = new URLSearchParams(search).get('category');
    if (
      param === 'websites' ||
      param === 'mobile-apps' ||
      param === 'books' ||
      param === 'printables'
    ) {
      return param;
    }
    return 'all';
  }, [search]);

  const [activeFilter, setActiveFilter] = useState<FilterValue>(initialCategory);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'sample_dev' | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setActiveFilter(initialCategory);
  }, [initialCategory]);

  const fetchProducts = useCallback(async (filter: FilterValue) => {
    setLoading(true);
    setLoadError(null);
    const url =
      filter === 'all'
        ? '/api/products'
        : `/api/products?category=${encodeURIComponent(filter)}`;

    try {
      const res = await fetch(url);
      const data = (await res.json().catch(() => null)) as
        | (ProductsApiResponse & { error?: string })
        | null;

      if (!res.ok) {
        throw new Error(
          data?.error || 'Products could not be loaded from the catalogue server.',
        );
      }
      setProducts(Array.isArray(data?.products) ? data.products : []);
      setDataSource(data?.source || null);
    } catch (err) {
      setProducts([]);
      setDataSource(null);
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Products could not be loaded right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(activeFilter);
  }, [activeFilter, fetchProducts]);

  const handleFilterChange = (value: FilterValue) => {
    setActiveFilter(value);
    const nextUrl = value === 'all' ? '/products' : `/products?category=${value}`;
    navigate(nextUrl, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.short_description.toLowerCase().includes(trimmed),
    );
  }, [products, query]);

  return (
    <div>
      <Seo
        title="Digital Products — Curve Studio"
        description="Explore ready-made business websites, mobile applications, books, and printable planning kits from Curve Studio."
        path={activeFilter === 'all' ? '/products' : `/products?category=${activeFilter}`}
      />

      <section className="orionix-hero-stage border-b border-border-subtle py-16 md:py-24">
        <div aria-hidden="true" className="orionix-glow-backdrop" />
        <div className="container-studio relative z-10">
          <div className="max-w-3xl">
            <p className="eyebrow-label">Works &amp; Products</p>
            <h1 className="mt-3 page-heading text-text-primary">
              Ready-made products built to launch fast
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-text-secondary md:text-lg">
              Business websites, mobile apps, books, and printables crafted by Curve Studio
              and delivered through verified platforms.
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div
              role="tablist"
              aria-label="Filter products by category"
              className="flex w-full flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-surface-primary p-1 sm:w-fit"
            >
              {filters.map((filter) => {
                const selected = activeFilter === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleFilterChange(filter.value)}
                    className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-4 py-2 font-display text-sm font-medium transition-colors ${
                      selected
                        ? 'bg-brand-primary text-on-brand'
                        : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center md:w-auto">
              <div className="relative w-full md:w-72">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search works"
                  aria-label="Search products"
                  className="form-input rounded-xl pl-10 pr-10 text-text-primary"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text-primary"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label="View layout"
                className="inline-flex w-fit shrink-0 items-center gap-1 rounded-xl border border-border-subtle bg-surface-primary p-1"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 font-display text-xs font-medium transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-brand-primary text-on-brand'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Grid
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 font-display text-xs font-medium transition-colors ${
                    viewMode === 'list'
                      ? 'bg-brand-primary text-on-brand'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container-studio">
          {dataSource === 'sample_dev' && !loadError && (
            <div className="mb-8 rounded-xl border border-border-subtle bg-surface-primary px-4 py-3 text-sm text-text-secondary">
              Development mode: displaying sample catalogue records with placeholder links
              removed. Connect Supabase in production to publish live products.
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((key) => (
                <div key={key} className="surface-card overflow-hidden">
                  <div className="aspect-[4/3] animate-pulse bg-surface-elevated" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-24 animate-pulse rounded bg-surface-elevated" />
                    <div className="h-5 w-44 animate-pulse rounded bg-surface-elevated" />
                    <div className="h-4 w-full animate-pulse rounded bg-surface-elevated" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="mx-auto max-w-xl rounded-2xl border border-error/35 bg-[var(--status-error-bg)] p-8 text-center"
            >
              <AlertCircle className="mx-auto h-9 w-9 text-error" />
              <h2 className="mt-4 font-display text-xl font-semibold text-text-primary">
                Unable to load products
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{loadError}</p>
              <button
                type="button"
                onClick={() => fetchProducts(activeFilter)}
                className="btn-secondary mt-6"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="surface-card py-16 text-center px-6">
              <h2 className="font-display text-xl font-semibold text-text-primary">
                No matching products
              </h2>
              <p className="mt-2 text-sm text-text-secondary">
                Try switching categories or clearing your search term.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  handleFilterChange('all');
                }}
                className="btn-secondary mt-6"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex items-center justify-between gap-4 border-b border-border-subtle pb-4 font-mono text-xs text-text-muted tabular-nums">
                <span>
                  Showing {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'product' : 'products'}
                </span>
                <span className="uppercase tracking-[0.08em]">
                  {viewMode === 'grid' ? 'Gallery view' : 'Index view'}
                </span>
              </div>

              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((product, idx) => (
                    <Reveal key={product.id} delayMs={Math.min(idx * 55, 280)} className="h-full">
                      <ProductCard product={product} />
                    </Reveal>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-border-subtle border-b border-border-subtle">
                  {filteredProducts.map((product, idx) => {
                    const statusLabel = product.is_sample
                      ? 'Sample'
                      : product.status === 'coming_soon'
                        ? 'Coming Soon'
                        : 'Available';
                    return (
                      <Link
                        key={product.id}
                        to={`/products/${product.slug}`}
                        className="works-list-row group grid grid-cols-12 items-center gap-4 rounded-xl py-5 sm:gap-6 sm:py-6"
                      >
                        <span className="col-span-2 font-mono text-xs text-text-muted tabular-nums sm:col-span-1">
                          {String(idx + 1).padStart(2, '0')}
                        </span>

                        <div className="col-span-10 flex items-center gap-4 sm:col-span-5">
                          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-border-subtle sm:h-16 sm:w-24">
                            <ProductPreview
                              product={product}
                              className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate font-display text-lg font-semibold tracking-[-0.025em] text-text-primary sm:text-xl">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 truncate text-xs text-text-muted sm:hidden">
                              {categoryLabels[product.category]} · {statusLabel}
                            </p>
                          </div>
                        </div>

                        <span className="hidden font-mono text-xs uppercase tracking-[0.06em] text-text-secondary sm:col-span-2 sm:inline">
                          {categoryLabels[product.category]}
                        </span>

                        <span className="hidden font-mono text-xs text-text-muted sm:col-span-2 sm:inline">
                          {statusLabel}
                        </span>

                        <div className="col-span-12 flex items-center justify-between gap-3 pl-10 sm:col-span-2 sm:justify-end sm:pl-0">
                          <span className="font-mono text-sm font-medium text-text-primary tabular-nums">
                            {formatPrice(product.price, product.currency)}
                          </span>
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-default text-text-secondary transition-all duration-200 group-hover:border-brand-accent group-hover:bg-brand-glow group-hover:text-brand-accent">
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
