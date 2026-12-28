import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from '../lib/router.tsx';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

/** Minimal corner-bracketed concentric rings mark for Creative Services */
function ServicesGeometryMark() {
  return (
    <svg
      viewBox="0 0 240 168"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[230px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
    >
      {/* Corner reticle brackets */}
      <path d="M 18 32 V 14 H 36" stroke="currentColor" strokeWidth="1.4" />
      <path d="M 204 14 H 222 V 32" stroke="currentColor" strokeWidth="1.4" />
      <path d="M 18 136 V 154 H 36" stroke="currentColor" strokeWidth="1.4" />
      <path d="M 204 154 H 222 V 136" stroke="currentColor" strokeWidth="1.4" />
      {/* Concentric precision circles */}
      <circle cx="120" cy="84" r="58" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="120" cy="84" r="42" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="120" cy="84" r="26" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="120" cy="84" r="10" stroke="currentColor" strokeWidth="1.4" />
      {/* Center crosshair */}
      <path d="M 116 80 L 124 88 M 124 80 L 116 88" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** Minimal corner-bracketed interlocking circles mark for Digital Products */
function ProductsGeometryMark() {
  return (
    <svg
      viewBox="0 0 240 168"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[230px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
    >
      {/* Corner reticle brackets */}
      <path d="M 18 32 V 14 H 36" stroke="currentColor" strokeWidth="1.4" />
      <path d="M 204 14 H 222 V 32" stroke="currentColor" strokeWidth="1.4" />
      <path d="M 18 136 V 154 H 36" stroke="currentColor" strokeWidth="1.4" />
      <path d="M 204 154 H 222 V 136" stroke="currentColor" strokeWidth="1.4" />
      {/* Interlocking Venn circles echoing precision modular systems */}
      <circle cx="120" cy="66" r="36" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="96" cy="100" r="36" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="144" cy="100" r="36" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="120" cy="89" r="3.5" fill="#FF5500" />
    </svg>
  );
}

/**
 * Home Page Section 2 matching the uploaded reference video:
 * - Act 1: "Two creative engines under one roof." sweeps smoothly right-to-left along
 *   a curved arch SVG textPath controlled by scroll.
 * - Act 2: Only 2 bold geometric cards rise staggered from below — Creative Services
 *   and Digital Products — strictly in Black (#000000), White (#FFFFFF), and Signal Orange (#FF5500).
 */
export function StudioEnginesSection() {
  const trackRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const textRef = useRef<SVGTextElement | null>(null);
  const [progress, setProgress] = useState(0); // smoothed 0 .. 1
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pathMetrics, setPathMetrics] = useState({ pathLen: 1850, textLen: 1450 });

  /* Measure exact curve & headline pixel lengths so the sweep starts and exits seamlessly */
  useEffect(() => {
    const measure = () => {
      const pEl = pathRef.current;
      const tEl = textRef.current;
      if (!pEl || !tEl) return;
      try {
        const pathLen = pEl.getTotalLength();
        const textLen = tEl.getComputedTextLength();
        if (pathLen > 0 && textLen > 0) {
          setPathMetrics({ pathLen, textLen });
        }
      } catch {
        // Fallback metrics remain in effect
      }
    };

    measure();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measure);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  /* Scroll-linked progress with silky RAF easing */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setReducedMotion(true);
      return;
    }

    let current = 0;
    let target = 0;
    let rafId = 0;

    const readTarget = () => {
      const el = trackRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(rect.height - window.innerHeight, 1);
      const passed = Math.min(Math.max(-rect.top, 0), scrollable);
      return passed / scrollable;
    };

    const tick = () => {
      const diff = target - current;
      current += diff * 0.14;
      if (Math.abs(diff) < 0.0008) {
        current = target;
        setProgress(current);
        rafId = 0;
        return;
      }
      setProgress(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      target = readTarget();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    target = readTarget();
    current = target;
    setProgress(current);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  /* Accessible static fallback when user prefers reduced motion */
  if (reducedMotion) {
    return (
      <section className="section-divider py-20 md:py-28">
        <div className="container-studio">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow-label">Studio overview</p>
            <h2 className="mt-3 section-heading text-text-primary">
              Two creative engines under one roof
              <span className="text-[#FF5500]">.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary md:text-[15px]">
              Custom client craft paired with our own catalogue of ready-to-launch digital
              products, books, and printables.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
            <Link
              to="/services"
              className="group flex flex-col justify-between rounded-[20px] bg-[#FF5500] p-7 text-[#000000] transition-transform duration-300 hover:-translate-y-1 sm:p-9"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em]">
                    01 · Custom studio work
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                    Creative Services
                  </h3>
                </div>
                <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mx-auto my-8 flex h-36 w-full items-center justify-center">
                <ServicesGeometryMark />
              </div>
              <p className="text-sm leading-relaxed text-black/80 md:text-[15px]">
                Branding, custom websites, Android and iOS mobile apps, social media creatives,
                print collateral, and book publication design tailored to your business.
              </p>
            </Link>

            <Link
              to="/products"
              className="group flex flex-col justify-between rounded-[20px] border border-border-default bg-[#FFFFFF] p-7 text-[#000000] transition-transform duration-300 hover:-translate-y-1 sm:p-9"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[#FF5500]">
                    02 · Built in-house
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                    Digital Products
                  </h3>
                </div>
                <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5500]" />
              </div>
              <div className="mx-auto my-8 flex h-36 w-full items-center justify-center">
                <ProductsGeometryMark />
              </div>
              <p className="text-sm leading-relaxed text-black/75 md:text-[15px]">
                Ready-made websites, mobile apps, digital and print books, and printable
                planners ready to explore.
              </p>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  /* Phase 1 (0.00 -> 0.62): Curved arched headline glides seamlessly from right edge across to left edge */
  const textPhase = clamp01(progress / 0.64);
  const startPx = pathMetrics.pathLen + 80;
  const endPx = -pathMetrics.textLen - 80;
  const textOffsetPx = startPx + (endPx - startPx) * textPhase;
  const textLayerOpacity = progress < 0.64 ? 1 : Math.max(0, 1 - (progress - 0.64) / 0.1);
  const introOpacity = progress < 0.52 ? 1 : Math.max(0, 1 - (progress - 0.52) / 0.14);

  /* Phase 2 (0.52 -> 0.90): Two bold poster cards rise staggered from below just like the video */
  const card1T = easeOutCubic((progress - 0.52) / 0.28);
  const card2T = easeOutCubic((progress - 0.59) / 0.28);

  return (
    <section
      ref={trackRef}
      aria-label="Two creative engines under one roof"
      className="section-divider relative isolate h-[250vh] min-h-[1900px] bg-bg-primary md:h-[290vh] md:min-h-[2200px]"
    >
      {/* Sticky full-viewport stage */}
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden bg-bg-primary">
        {/* Quiet top bar */}
        <div className="relative z-20 flex shrink-0 items-center justify-between gap-4 px-5 pt-5 sm:px-8 lg:px-12 lg:pt-7">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FF5500]" />
            <span className="eyebrow-label">Studio Overview</span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-muted">
            {progress < 0.58 ? 'Scroll to reveal' : '02 Engines'}
          </span>
        </div>

        {/* Center Interactive Stage: Arched Sweeping Text + Rising Two-Card Deck */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
          {/* Quiet centered intro copy (visible during the curved headline sweep) */}
          <p
            aria-hidden={introOpacity <= 0.02}
            className="pointer-events-none absolute top-[12%] z-10 max-w-xl px-6 text-center text-sm leading-relaxed text-text-secondary sm:top-[14%] sm:text-[15px] md:text-base"
            style={{
              opacity: Number(introOpacity.toFixed(3)),
              transform: `translate3d(0, ${((1 - introOpacity) * -18).toFixed(1)}px, 0)`,
            }}
          >
            Custom client craft paired with our own catalogue of ready-to-launch digital
            products, books, and printables.
          </p>

          {/* Act 1: Giant Arched SVG Text Path Sweeping Right → Left */}
          <div
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
            style={{
              opacity: Number(textLayerOpacity.toFixed(3)),
              visibility: textLayerOpacity <= 0.005 ? 'hidden' : 'visible',
            }}
          >
            <svg
              viewBox="0 0 1440 420"
              preserveAspectRatio="xMidYMid slice"
              className="h-[300px] w-full sm:h-[360px] lg:h-[430px]"
              role="img"
              aria-label="Two creative engines under one roof."
            >
              <defs>
                <path
                  ref={pathRef}
                  id="studio-engines-arc-path"
                  d="M -160 330 Q 720 68 1600 330"
                />
              </defs>
              <text
                ref={textRef}
                className="font-display font-semibold"
                style={{
                  fontSize: '108px',
                  letterSpacing: '-0.038em',
                  fill: 'var(--text-primary)',
                }}
              >
                <textPath
                  href="#studio-engines-arc-path"
                  startOffset={`${textOffsetPx.toFixed(1)}px`}
                >
                  Two creative engines under one roof
                  <tspan fill="#FF5500">.</tspan>
                </textPath>
              </text>
            </svg>
          </div>

          {/* Act 2: Only 2 Bold Cards Rising Staggered from Below */}
          <div className="container-studio relative z-20 flex h-full w-full items-center justify-center py-4 sm:py-6">
            <div className="grid w-full max-w-5xl grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              {/* Card 1: Creative Services (Signal Orange + Pure Black) */}
              <div
                style={{
                  transform: `translate3d(0, ${((1 - card1T) * 110).toFixed(2)}%, 0)`,
                  opacity: Number(Math.min(1, card1T * 1.4).toFixed(3)),
                  pointerEvents: card1T > 0.35 ? 'auto' : 'none',
                  willChange: 'transform, opacity',
                }}
              >
                <Link
                  to="/services"
                  className="group flex h-full flex-col justify-between rounded-[20px] bg-[#FF5500] p-5 text-[#000000] shadow-[0_28px_64px_-24px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:-translate-y-1 sm:p-7 lg:min-h-[430px] lg:p-9"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-black/80">
                        01 · Custom studio work
                      </span>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-[-0.03em] sm:mt-2 sm:text-3xl lg:text-[34px]">
                        Creative Services
                      </h3>
                    </div>
                    <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>

                  <div className="mx-auto my-3 flex h-[90px] w-full items-center justify-center sm:my-6 sm:h-[140px] lg:h-[168px]">
                    <ServicesGeometryMark />
                  </div>

                  <p className="text-[13px] leading-relaxed text-black/82 sm:text-sm lg:text-[15px]">
                    Branding, custom websites, Android and iOS mobile apps, social media
                    creatives, print collateral, and book publication design tailored to your
                    business.
                  </p>
                </Link>
              </div>

              {/* Card 2: Digital Products (Pure White + Pure Black + Orange accent dot) */}
              <div
                style={{
                  transform: `translate3d(0, ${((1 - card2T) * 115).toFixed(2)}%, 0)`,
                  opacity: Number(Math.min(1, card2T * 1.4).toFixed(3)),
                  pointerEvents: card2T > 0.35 ? 'auto' : 'none',
                  willChange: 'transform, opacity',
                }}
              >
                <Link
                  to="/products"
                  className="group flex h-full flex-col justify-between rounded-[20px] border border-black/15 bg-[#FFFFFF] p-5 text-[#000000] shadow-[0_28px_64px_-24px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:-translate-y-1 dark:border-white/20 sm:p-7 lg:min-h-[430px] lg:p-9"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FF5500]">
                        02 · Built in-house
                      </span>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-[-0.03em] sm:mt-2 sm:text-3xl lg:text-[34px]">
                        Digital Products
                      </h3>
                    </div>
                    <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5500]" />
                  </div>

                  <div className="mx-auto my-3 flex h-[90px] w-full items-center justify-center sm:my-6 sm:h-[140px] lg:h-[168px]">
                    <ProductsGeometryMark />
                  </div>

                  <p className="text-[13px] leading-relaxed text-black/75 sm:text-sm lg:text-[15px]">
                    Ready-made websites, mobile apps, digital and print books, and printable
                    planners ready to explore.
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Slim bottom progress rail */}
        <div className="relative z-20 flex shrink-0 items-center justify-between gap-6 border-t border-border-subtle px-5 py-3.5 sm:px-8 lg:px-12">
          <div className="relative h-[2px] max-w-xs flex-1 overflow-hidden bg-border-subtle">
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-full origin-left bg-[#FF5500]"
              style={{
                transform: `scaleX(${Math.max(0.05, progress).toFixed(4)})`,
              }}
            />
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-muted">
            Curve Studio
          </span>
        </div>
      </div>
    </section>
  );
}
