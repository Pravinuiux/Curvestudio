import { type RefObject, useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Writes a normalized scroll progress value (0..1) into `--scroll-p` on the target
 * element using requestAnimationFrame without triggering React re-renders.
 * Mode 'enter': 0 when element top hits bottom of viewport, 1 when top hits top of viewport.
 * Mode 'through': 0 when element top hits bottom of viewport, 1 when element bottom leaves top.
 * Mode 'sticky': 0 when element top hits top of viewport, 1 when element bottom hits bottom of viewport.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  mode: 'enter' | 'through' | 'sticky' = 'through',
  fallbackValue = 1,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      el.style.setProperty('--scroll-p', String(fallbackValue));
      return;
    }

    let rafId = 0;

    const measure = () => {
      const target = ref.current;
      if (target) {
        const rect = target.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        let raw = 0;

        if (mode === 'enter') {
          raw = (vh - rect.top) / vh;
        } else if (mode === 'sticky') {
          const span = Math.max(rect.height - vh, 1);
          raw = -rect.top / span;
        } else {
          const span = Math.max(vh + rect.height, 1);
          raw = (vh - rect.top) / span;
        }

        const clamped = Math.min(Math.max(raw, 0), 1);
        target.style.setProperty('--scroll-p', clamped.toFixed(4));
      }
      rafId = 0;
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref, mode, fallbackValue]);
}

/**
 * Tracks which child row marked with `[data-scroll-step]` is closest to the viewport
 * reading line (38% down the screen) for synchronized sticky storytelling panels.
 */
export function useActiveScrollStep(
  containerRef: RefObject<HTMLElement | null>,
  count: number,
): number {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined' || count <= 0) return;

    let rafId = 0;

    const measure = () => {
      const host = containerRef.current;
      if (host) {
        const items = host.querySelectorAll<HTMLElement>('[data-scroll-step]');
        const focalY = (window.innerHeight || 800) * 0.4;
        let bestIdx = 0;
        let bestDist = Infinity;

        items.forEach((node, idx) => {
          const rect = node.getBoundingClientRect();
          const center = rect.top + rect.height * 0.42;
          const dist = Math.abs(center - focalY);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = idx;
          }
        });

        setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
      }
      rafId = 0;
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [containerRef, count]);

  return activeIndex;
}
