import { useSiteContent } from '../lib/SiteContentContext.tsx';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

const DEFAULT_LOGO_SRC = '/assets/aistudio/Cromatic_Curve_Posters-03_d2194a77.png';

/**
 * Official Curve Studio brand logo using the uploaded mark (or owner-updated logo from Admin).
 */
export function BrandLogo({ size = 'md', showWordmark = true }: BrandLogoProps) {
  const { siteConfig } = useSiteContent();
  const logoSrc = siteConfig.images.brandLogo || DEFAULT_LOGO_SRC;
  const brandName = siteConfig.content.brandName || 'Curve Studio';

  const imageClass =
    size === 'sm'
      ? 'h-7 w-7 shrink-0 rounded-full object-contain ring-1 ring-border-subtle dark:ring-white/15'
      : 'h-8 w-8 shrink-0 rounded-full object-contain ring-1 ring-border-subtle dark:ring-white/15';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <img
        src={logoSrc}
        alt={`${brandName} logo`}
        width={size === 'sm' ? 28 : 32}
        height={size === 'sm' ? 28 : 32}
        decoding="async"
        className={imageClass}
      />
      {showWordmark && (
        <span
          className={`font-display font-semibold tracking-tight text-text-primary whitespace-nowrap ${
            size === 'sm' ? 'text-[17px]' : 'text-lg'
          }`}
        >
          {brandName}
        </span>
      )}
    </span>
  );
}
