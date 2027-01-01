import { useEffect, useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-surface-elevated text-text-muted ${className}`}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="mb-2 text-brand-accent/70"
        >
          <rect
            x="4"
            y="6"
            width="32"
            height="28"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M10 28C14 21 19 21 23 26C25 23 28 22 30 26"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="14" cy="15" r="2.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        {fallbackLabel && (
          <span className="px-4 text-center text-xs font-medium text-text-secondary">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
