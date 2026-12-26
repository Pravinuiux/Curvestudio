import { ArrowUpRight } from 'lucide-react';
import { categoryLabels, formatPrice } from '../data/sampleProducts.ts';
import { Link } from '../lib/router.tsx';
import type { Product } from '../types/studio.ts';
import { ProductPreview } from './ProductPreview.tsx';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const categoryLabel = categoryLabels[product.category];
  const priceLabel = formatPrice(product.price, product.currency);

  const statusLabel = product.is_sample
    ? 'Sample'
    : product.status === 'coming_soon'
      ? 'Coming Soon'
      : 'Available';

  return (
    <Link to={`/products/${product.slug}`} className="product-card group">
      <div className="overflow-hidden border-b border-border-subtle">
        <ProductPreview
          product={product}
          className="aspect-[4/3] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 font-mono text-[11px] font-medium text-text-muted">
          <span className="text-brand-accent">{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{statusLabel}</span>
        </div>

        <h3 className="mt-2.5 font-display text-xl font-bold leading-snug tracking-[-0.025em] text-text-primary transition-colors group-hover:text-brand-accent">
          {product.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {product.short_description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-border-subtle pt-4">
            <span className="font-mono text-sm font-medium text-text-primary tabular-nums">
              {priceLabel}
            </span>
            <span className="inline-flex items-center gap-1 font-display text-sm font-semibold text-text-primary transition-colors group-hover:text-brand-accent">
              Explore
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
