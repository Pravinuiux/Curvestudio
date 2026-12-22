interface OrbitalPatternProps {
  variant?: 'hero' | 'band' | 'cta';
}

/**
 * Lightweight, non-interactive orbital arc & dashed meridian background accent.
 * Uses theme-aware CSS variables so it adapts gently across Light and Dark modes.
 */
export function OrbitalPattern({ variant = 'hero' }: OrbitalPatternProps) {
  if (variant === 'band') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 360"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <circle
          cx="1020"
          cy="180"
          r="260"
          stroke="var(--orbital-line)"
          strokeWidth="1"
          strokeDasharray="3 7"
        />
        <circle
          cx="1020"
          cy="180"
          r="195"
          stroke="var(--orbital-line-soft)"
          strokeWidth="1"
        />
        <path
          d="M740 360C820 220 960 120 1200 95"
          stroke="var(--orbital-line)"
          strokeWidth="1"
          strokeDasharray="2 6"
        />
        <path
          d="M840 360C910 245 1030 165 1200 145"
          stroke="var(--orbital-line-soft)"
          strokeWidth="1"
        />
      </svg>
    );
  }

  if (variant === 'cta') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <circle
          cx="600"
          cy="440"
          r="340"
          stroke="var(--orbital-line)"
          strokeWidth="1"
          strokeDasharray="3 8"
        />
        <circle
          cx="600"
          cy="440"
          r="260"
          stroke="var(--orbital-line-soft)"
          strokeWidth="1"
        />
        <circle
          cx="600"
          cy="440"
          r="185"
          stroke="var(--orbital-line-soft)"
          strokeWidth="1"
          strokeDasharray="2 6"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 760"
      fill="none"
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* Large left-sweeping orbital arc inspired by subtle globe meridians */}
      <circle
        cx="220"
        cy="290"
        r="390"
        stroke="var(--orbital-line)"
        strokeWidth="1"
        strokeDasharray="2 7"
      />
      <circle
        cx="220"
        cy="290"
        r="340"
        stroke="var(--orbital-line-soft)"
        strokeWidth="1"
      />
      <ellipse
        cx="220"
        cy="290"
        rx="240"
        ry="390"
        transform="rotate(-14 220 290)"
        stroke="var(--orbital-line)"
        strokeWidth="1"
        strokeDasharray="1 6"
      />

      {/* Counter-balanced right orbital sweep */}
      <circle
        cx="1260"
        cy="210"
        r="320"
        stroke="var(--orbital-line)"
        strokeWidth="1"
        strokeDasharray="3 8"
      />
      <circle
        cx="1260"
        cy="210"
        r="245"
        stroke="var(--orbital-line-soft)"
        strokeWidth="1"
      />
      <path
        d="M930 -20C1060 95 1170 250 1240 460"
        stroke="var(--orbital-line)"
        strokeWidth="1"
        strokeDasharray="2 6"
      />
      <path
        d="M110 620C430 470 980 465 1350 610"
        stroke="var(--orbital-line-soft)"
        strokeWidth="1"
      />
    </svg>
  );
}
