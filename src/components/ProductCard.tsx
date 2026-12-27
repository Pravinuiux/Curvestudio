import { ArrowUpRight } from 'lucide-react';
import { categoryLabels, formatPrice } from '../data/sampleProducts.ts';
import { Link } from '../lib/router.tsx';
import type { Product } from '../types/studio.ts';
import { ProductPreview } from './ProductPreview.tsx';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'featured';
}

export function ProductCard({ product, variant = 'default' }: ProductCardProps) {
  const categoryLabel = categoryLabels[product.category];
  const priceLabel = formatPrice(product.price, product.currency);

  const statusLabel = product.is_sample
    ? 'Sample'
    : product.status === 'coming_soon'
      ? 'Coming Soon'
      : 'Available';

  return (
    <Link to={`/products/${product.slug}`} className="product-card group">
      <div className="relative overflow-hidden border-b border-border-subtle">
        <ProductPreview
          product={product}
          className={`${
            variant === 'featured' ? 'aspect-[16/10]' : 'aspect-[4/3]'
          } transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]`}
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <span className="text-text-secondary">{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{statusLabel}</span>
        </div>

        <div className="mt-2.5 flex items-start justify-between gap-4">
          <h3
            className={`font-display font-semibold leading-snug tracking-[-0.025em] text-text-primary transition-colors group-hover:text-brand-accent ${
              variant === 'featured' ? 'text-xl md:text-2xl' : 'text-lg'
            }`}
          >
            {product.name}
          </h3>
          <ArrowUpRight
            aria-hidden="true"
            className="mt-1 h-4 w-4 shrink-0 text-text-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-accent"
          />
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {product.short_description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-border-subtle pt-4 text-xs">
            <span className="font-mono text-sm font-medium text-text-primary tabular-nums">
              {priceLabel}
            </span>
            <span className="font-display font-medium text-text-secondary transition-colors group-hover:text-text-primary">
              View details
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
