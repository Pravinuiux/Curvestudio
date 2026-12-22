import { AlertCircle, RefreshCw, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { OrbitalPattern } from '../components/OrbitalPattern.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { Seo } from '../components/Seo.tsx';
import { useRouter } from '../lib/router.tsx';
import type { Product, ProductCategory, ProductsApiResponse } from '../types/studio.ts';

type FilterValue = 'all' | ProductCategory;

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

      <section className="section-band-atmosphere relative overflow-hidden border-b border-border-subtle py-14 md:py-20">
        <div aria-hidden="true" className="band-grid-surface pointer-events-none absolute inset-0" />
        <OrbitalPattern variant="band" />
        <div className="container-studio relative">
          <div className="max-w-3xl">
            <p className="eyebrow-label">Digital Products</p>
            <h1 className="mt-3 page-heading">Explore ready-made digital products</h1>
            <p className="mt-4 text-[15px] leading-relaxed text-text-secondary md:text-lg">
              Ready-made websites, mobile apps, books, and printables designed with restraint
              and distributed through verified platforms.
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div
              role="tablist"
              aria-label="Filter products by category"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-bg-primary p-1 w-fit"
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
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                      selected
                        ? 'bg-brand-primary text-on-brand shadow-sm'
                        : 'text-text-secondary hover:bg-surface-primary hover:text-text-primary'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="form-input rounded-full pl-10 pr-10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-primary"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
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
              <div className="mb-6 text-xs text-text-muted tabular-nums">
                Showing {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'product' : 'products'}
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
