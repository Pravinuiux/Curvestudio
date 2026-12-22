import { useTheme } from '../lib/theme.tsx';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  /** Optional verified official logo file paths for light & dark themes. */
  lightSrc?: string;
  darkSrc?: string;
  showWordmark?: boolean;
}

/**
 * Centralized Curve Studio brand logo component.
 * Note: The uploaded attachment `image_7452e597.png` is an ArtiFlow website
 * reference mockup rather than the Curve Studio logo, so this component
 * intentionally keeps the existing Curve Studio mark until the official logo
 * PNG/SVG asset is supplied via `lightSrc` / `darkSrc`.
 */
export function BrandLogo({
  size = 'md',
  lightSrc,
  darkSrc,
  showWordmark = true,
}: BrandLogoProps) {
  const { resolvedTheme } = useTheme();
  const activeSrc = resolvedTheme === 'dark' ? darkSrc || lightSrc : lightSrc || darkSrc;
  const dimension = size === 'sm' ? 22 : 26;

  if (activeSrc) {
    return (
      <span className="inline-flex items-center gap-2.5 shrink-0">
        <img
          src={activeSrc}
          alt="Curve Studio logo"
          className={size === 'sm' ? 'h-6 w-auto object-contain' : 'h-7 w-auto object-contain'}
        />
        {showWordmark && (
          <span className="font-display text-lg font-semibold tracking-tight text-text-primary whitespace-nowrap">
            Curve Studio
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="22"
          height="22"
          rx="6"
          fill="var(--surface-primary)"
          stroke="var(--border-subtle)"
          strokeWidth="1.25"
        />
        <path
          d="M6 16C7.5 10.5 10.5 8 15 8C16.2 8 17.2 8.2 18 8.6"
          stroke="var(--brand-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="17.5" cy="15.5" r="2" fill="var(--brand-primary)" />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-semibold tracking-tight text-text-primary whitespace-nowrap">
          Curve Studio
        </span>
      )}
    </span>
  );
}
