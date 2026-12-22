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

  const badgeClass = product.is_sample
    ? 'status-badge status-badge-sample'
    : product.status === 'coming_soon'
      ? 'status-badge status-badge-soon'
      : 'status-badge status-badge-available';

  const badgeLabel = product.is_sample
    ? 'Sample'
    : product.status === 'coming_soon'
      ? 'Coming Soon'
      : 'Available';

  return (
    <Link to={`/products/${product.slug}`} className="product-card group">
      <ProductPreview
        product={product}
        className="aspect-[4/3] border-b border-border-subtle"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-brand-accent">{categoryLabel}</span>
          <span className={badgeClass}>{badgeLabel}</span>
        </div>

        <h3 className="mt-3 font-display text-[19px] font-semibold leading-snug tracking-tight text-text-primary transition-colors group-hover:text-brand-accent">
          {product.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {product.short_description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-border-subtle pt-4">
            <span className="text-sm font-semibold text-text-primary tabular-nums">
              {priceLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-accent transition-colors group-hover:text-text-primary">
              View details
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
