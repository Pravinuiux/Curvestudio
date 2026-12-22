interface BrandLogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

const OFFICIAL_LOGO_SRC = '/assets/aistudio/Cromatic_Curve_Posters-03_d2194a77.png';

/**
 * Official Curve Studio brand logo using the uploaded mark without altering,
 * cropping, stretching, or recolouring the original artwork.
 */
export function BrandLogo({ size = 'md', showWordmark = true }: BrandLogoProps) {
  const imageClass =
    size === 'sm'
      ? 'h-7 w-7 shrink-0 rounded-full object-contain ring-1 ring-border-subtle dark:ring-white/15'
      : 'h-8 w-8 shrink-0 rounded-full object-contain ring-1 ring-border-subtle dark:ring-white/15';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <img
        src={OFFICIAL_LOGO_SRC}
        alt="Curve Studio logo"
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
          Curve Studio
        </span>
      )}
    </span>
  );
}
