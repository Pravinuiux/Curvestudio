import type { Product } from '../types/studio.ts';
import { SafeImage } from './SafeImage.tsx';

interface ProductPreviewProps {
  product: Product;
  className?: string;
}

/**
 * Renders either the product's photographic mockup or a bespoke dual-theme
 * architectural CSS/SVG preview matching Curve Studio's visual system.
 */
export function ProductPreview({ product, className = 'aspect-[4/3]' }: ProductPreviewProps) {
  if (product.image_url) {
    return (
      <div className={`relative w-full overflow-hidden bg-bg-secondary ${className}`}>
        <SafeImage
          src={product.image_url}
          alt={`${product.name} — ${product.category.replace('-', ' ')} preview`}
          fallbackLabel={product.name}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (product.preview_variant === 'mobile-notes') {
    return (
      <div
        className={`preview-gradient-bg relative flex w-full items-center justify-center overflow-hidden p-6 ${className}`}
      >
        <div className="flex items-end gap-4">
          <div className="w-24 rounded-2xl border border-border-default bg-bg-primary p-2.5 shadow-lg sm:w-28">
            <div className="mx-auto mb-2.5 h-1 w-8 rounded-full bg-border-subtle" />
            <div className="space-y-1.5">
              <div className="h-2.5 w-14 rounded bg-text-primary/85" />
              <div className="h-1.5 w-full rounded bg-border-subtle" />
              <div className="h-1.5 w-4/5 rounded bg-border-subtle" />
              <div className="mt-3 rounded-lg border border-border-subtle bg-surface-primary p-2">
                <div className="h-1.5 w-10 rounded bg-brand-accent" />
                <div className="mt-1.5 h-1.5 w-full rounded bg-border-default" />
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-primary p-2">
                <div className="h-1.5 w-8 rounded bg-text-muted" />
                <div className="mt-1.5 h-1.5 w-3/4 rounded bg-border-subtle" />
              </div>
            </div>
          </div>
          <div className="w-24 translate-y-2 rounded-2xl border border-border-default bg-bg-primary p-2.5 shadow-lg sm:w-28">
            <div className="mx-auto mb-2.5 h-1 w-8 rounded-full bg-border-subtle" />
            <div className="space-y-2">
              <div className="h-1.5 w-12 rounded bg-text-muted" />
              <div className="h-8 w-full rounded-lg border border-border-subtle bg-surface-primary" />
              <div className="h-1.5 w-10 rounded bg-text-muted" />
              <div className="h-10 w-full rounded-lg border border-brand-primary/40 bg-brand-primary/15" />
              <div className="h-6 w-full rounded-full bg-brand-primary" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (product.preview_variant === 'printable-sprint') {
    return (
      <div
        className={`preview-gradient-bg relative flex w-full items-center justify-center overflow-hidden p-6 ${className}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-32 rounded-lg border border-border-default bg-surface-elevated p-3 shadow-lg sm:w-36">
            <div className="flex items-center justify-between border-b border-border-subtle pb-1.5">
              <div className="h-1.5 w-14 rounded bg-text-primary/80" />
              <div className="h-1.5 w-5 rounded bg-brand-accent/70" />
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              <div className="h-10 rounded border border-border-subtle bg-bg-secondary" />
              <div className="h-10 rounded border border-border-subtle bg-bg-secondary" />
              <div className="h-10 rounded border border-border-subtle bg-bg-secondary" />
              <div className="h-10 rounded border border-border-subtle bg-bg-secondary" />
            </div>
            <div className="mt-2.5 h-1.5 w-4/5 rounded bg-border-default" />
          </div>
          <div className="hidden w-28 -rotate-2 rounded-lg border border-border-subtle bg-surface-primary p-3 shadow-lg sm:block">
            <div className="h-1.5 w-12 rounded bg-brand-accent" />
            <div className="mt-3 space-y-2">
              <div className="h-1.5 w-full rounded bg-border-default" />
              <div className="h-1.5 w-5/6 rounded bg-border-subtle" />
              <div className="h-1.5 w-full rounded bg-border-subtle" />
              <div className="h-1.5 w-2/3 rounded bg-border-subtle" />
              <div className="h-1.5 w-full rounded bg-border-subtle" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`preview-gradient-bg relative flex w-full items-center justify-center overflow-hidden p-6 ${className}`}
    >
      <div className="relative flex h-44 w-32 flex-col justify-between rounded-r-md rounded-l-sm border border-border-default bg-surface-elevated p-4 shadow-lg sm:h-48 sm:w-36">
        <div className="absolute inset-y-0 left-0 w-2 rounded-l-sm bg-brand-primary" />
        <div className="pl-2">
          <div className="text-[10px] font-medium tracking-wide text-brand-accent">
            Field Manual
          </div>
          <div className="mt-2 font-display text-sm font-semibold leading-snug text-text-primary">
            {product.name}
          </div>
        </div>
        <div className="pl-2">
          <svg viewBox="0 0 80 28" fill="none" className="w-20" aria-hidden="true">
            <path d="M2 24C18 4 38 4 54 24" stroke="var(--border-default)" strokeWidth="1.5" />
            <path d="M24 24C40 4 60 4 78 24" stroke="var(--brand-accent)" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
