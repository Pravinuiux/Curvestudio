import { type RefObject, useEffect, useRef } from 'react';

interface HeroGlassCursorProps {
  containerRef: RefObject<HTMLElement | null>;
}

/**
 * Frosted glass circle that smoothly tracks pointer movement strictly inside
 * the homepage hero section. Uses direct DOM transforms via rAF for 60fps
 * performance with zero React re-renders, and stays disabled for touch
 * pointers and reduced-motion preferences.
 */
export function HeroGlassCursor({ containerRef }: HeroGlassCursorProps) {
  const circleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const circle = circleRef.current;
    if (!container || !circle || typeof window === 'undefined') return;

    const coarseQuery = window.matchMedia?.('(pointer: coarse)');
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (coarseQuery?.matches || motionQuery?.matches) return;

    let rafId = 0;
    let active = false;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const updateTransform = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      circle.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${active ? 1 : 0.72})`;

      const settled =
        Math.abs(targetX - currentX) < 0.25 && Math.abs(targetY - currentY) < 0.25;
      if (active || !settled) {
        rafId = window.requestAnimationFrame(updateTransform);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateTransform);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!active) {
        currentX = targetX;
        currentY = targetY;
        active = true;
        circle.style.opacity = '1';
      }
      startLoop();
    };

    const onPointerLeave = () => {
      active = false;
      circle.style.opacity = '0';
      startLoop();
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [containerRef]);

  return <div ref={circleRef} aria-hidden="true" className="hero-glass-cursor" />;
}
