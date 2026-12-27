import type { PointerEvent, ReactNode } from 'react';
import { useRef } from 'react';

interface OrionixCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Hairline bento container with a subtle pointer-tracking radial spotlight glow.
 * Degrades cleanly on touch devices and respects prefers-reduced-motion.
 */
export function OrionixCard({ children, className = '' }: OrionixCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`orionix-bento-card ${className}`}
    >
      {children}
    </div>
  );
}
