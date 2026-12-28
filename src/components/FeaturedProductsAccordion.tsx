import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { categoryLabels, formatPrice } from '../data/sampleProducts.ts';
import { Link } from '../lib/router.tsx';
import type { Product } from '../types/studio.ts';
import { ProductPreview } from './ProductPreview.tsx';

interface FeaturedProductsAccordionProps {
  products: Product[];
}

/**
 * Interactive single-row 3-card expanding showcase matching the uploaded reference video:
 * - Shows strictly 3 featured products in ONE horizontal row on desktop (never 2 rows).
 * - Hovering (or focusing/tapping) any card smoothly expands it to reveal its full
 *   description, sculpted image frame, and Signal Orange action arrow while the other
 *   two cards smoothly contract with soft orange ambient tinting.
 * - Strict 3-color palette: Black (#000000), White (#FFFFFF), Signal Orange (#FF5500).
 */
export function FeaturedProductsAccordion({ products }: FeaturedProductsAccordionProps) {
  const items = products.slice(0, 3);
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  return (
    <div className="relative">
      {/* Shared SVG double-window rounded clipPath echoing the reference video silhouette */}
      <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden="true">
        <defs>
          <clipPath id="featured-double-lobe-clip" clipPathUnits="objectBoundingBox">
            <rect x="0.02" y="0.0" width="0.96" height="0.54" rx="0.16" ry="0.14" />
            <rect x="0.02" y="0.46" width="0.96" height="0.54" rx="0.16" ry="0.14" />
            <rect x="0.09" y="0.28" width="0.82" height="0.44" />
          </clipPath>
        </defs>
      </svg>

      {/* Single horizontal row of 3 cards on desktop; smooth tappable stack on mobile */}
      <div className="flex flex-col gap-4 lg:h-[380px] lg:flex-row lg:gap-5">
        {items.map((product, index) => {
          const isActive = index === activeIndex;
          const categoryLabel = categoryLabels[product.category];
          const priceLabel = formatPrice(product.price, product.currency);

          return (
            <div
              key={product.id}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onClick={() => {
                if (!isActive) setActiveIndex(index);
              }}
              className={`group relative flex min-w-0 overflow-hidden rounded-[22px] border transition-[flex-grow,border-color,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? 'flex-[2.25] border-[#FF5500]/65 bg-surface-primary shadow-[var(--shadow-card-hover)]'
                  : 'flex-1 cursor-pointer border-border-subtle bg-surface-primary hover:border-[#FF5500]/45'
              }`}
              style={{
                minHeight: isActive ? '340px' : '148px',
              }}
            >
              {/* Soft subtle ambient Signal Orange wash + geometric sheen on collapsed cards */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{
                  opacity: isActive ? 0.14 : 1,
                  backgroundImage:
                    'radial-gradient(92% 85% at 86% 94%, rgba(255, 85, 0, 0.24) 0%, rgba(255, 85, 0, 0.08) 46%, transparent 78%)',
                }}
              />
              {/* Subtle translucent circular bubble motif echoing reference video */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 right-6 h-32 w-32 rounded-full border border-[#FF5500]/15 bg-[#FF5500]/[0.06] transition-opacity duration-500"
                style={{ opacity: isActive ? 0 : 1 }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-12 right-16 h-16 w-16 rounded-full bg-[#FF5500]/[0.07] transition-opacity duration-500"
                style={{ opacity: isActive ? 0 : 1 }}
              />

              {/* Inner card split layout */}
              <div className="relative z-10 flex w-full flex-col gap-5 p-6 sm:p-7 lg:flex-row lg:items-stretch lg:gap-4">
                {/* Left Content Column */}
                <div
                  className={`flex min-w-0 flex-col justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive ? 'lg:w-[46%] lg:shrink-0' : 'w-full'
                  }`}
                >
                  <div>
                    <p
                      className={`font-mono text-[11px] uppercase tracking-[0.08em] text-[#FF5500] transition-all duration-300 ${
                        isActive ? 'max-h-6 opacity-100' : 'max-h-0 overflow-hidden opacity-0'
                      }`}
                    >
                      {categoryLabel} · {priceLabel}
                    </p>

                    <h3
                      className={`font-display font-semibold leading-[1.12] tracking-[-0.03em] text-text-primary transition-all duration-300 ${
                        isActive ? 'mt-2 text-2xl sm:text-[26px]' : 'text-xl sm:text-[22px]'
                      }`}
                    >
                      {product.name}
                    </h3>

                    <p
                      className={`mt-3.5 line-clamp-4 text-sm leading-relaxed text-text-secondary transition-all duration-400 ${
                        isActive
                          ? 'max-h-32 translate-y-0 opacity-100 delay-100'
                          : 'pointer-events-none max-h-0 translate-y-2 overflow-hidden opacity-0'
                      }`}
                    >
                      {product.short_description}
                    </p>
                  </div>

                  {/* Bottom action row: "Read More" + circular arrow button */}
                  <div className="mt-6 flex items-center justify-between gap-4 pt-2 lg:mt-auto">
                    <Link
                      to={`/products/${product.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-3 font-display text-sm font-semibold text-text-primary transition-colors hover:text-[#FF5500]"
                    >
                      <span>Read More</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FF5500] text-[#000000] transition-transform duration-300 group-hover:translate-x-1"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      )}
                    </Link>

                    {!isActive && (
                      <Link
                        to={`/products/${product.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`View ${product.name}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-default bg-bg-primary/65 text-text-primary transition-all duration-200 hover:border-[#FF5500] hover:bg-[#FF5500] hover:text-[#000000]"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Right Sculpted Image Frame (smoothly revealed inside expanded card) */}
                <div
                  className={`relative overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? 'h-[220px] w-full opacity-100 delay-75 sm:h-[260px] lg:h-full lg:w-[54%] lg:translate-x-0'
                      : 'pointer-events-none hidden opacity-0 lg:block lg:w-0 lg:translate-x-6'
                  }`}
                >
                  <Link
                    to={`/products/${product.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Explore ${product.name}`}
                    className="block h-full w-full"
                    style={{ clipPath: 'url(#featured-double-lobe-clip)' }}
                  >
                    <ProductPreview
                      product={product}
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                    />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
