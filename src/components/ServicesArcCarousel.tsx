import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router.tsx';
import { useSiteContent } from '../lib/SiteContentContext.tsx';

/**
 * Adds a gentle hold plateau around each integer stop so every service card
 * settles crisply upright at center before sweeping smoothly down the arc.
 */
function applyCardDetent(raw: number, maxStep: number): number {
  const clamped = Math.max(0, Math.min(maxStep, raw));
  const base = Math.floor(clamped);
  if (base >= maxStep) return maxStep;

  const t = clamped - base;
  const hold = 0.12;
  if (t <= hold) return base;
  if (t >= 1 - hold) return base + 1;

  const u = (t - hold) / (1 - 2 * hold);
  const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  return base + eased;
}

const stepBadgeLabels = ['Start', 'Step 2', 'Step 3', 'Step 4', 'Step 5', 'Final'];

/**
 * Curved radial-ticked arc scroll carousel for the Services page, modeled directly
 * after the uploaded video reference. Strictly uses Black (#000000), White (#FFFFFF),
 * and Signal Orange (#FF5500) across both Light and Dark themes.
 */
export function ServicesArcCarousel() {
  const { sitePages } = useSiteContent();
  const servicesList = sitePages.services.services;
  const trackRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [floatProgress, setFloatProgress] = useState(0); // eased 0 .. count - 1
  const [rawLinear, setRawLinear] = useState(0); // 0 .. 1
  const [stageWidth, setStageWidth] = useState(1280);
  const [reducedMotion, setReducedMotion] = useState(false);

  const count = Math.max(1, servicesList.length);
  const maxStep = Math.max(1, count - 1);

  /* Track viewport/stage width so the arc radius and card spacing stay balanced on every device */
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof window === 'undefined') return;

    const measure = () => {
      setStageWidth(el.clientWidth || window.innerWidth);
    };
    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  /* Scroll-linked progress with smooth RAF interpolation */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setReducedMotion(true);
      return;
    }

    let currentLinear = 0;
    let targetLinear = 0;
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
      const diff = targetLinear - currentLinear;
      currentLinear += diff * 0.14;
      if (Math.abs(diff) < 0.0008) {
        currentLinear = targetLinear;
        setRawLinear(currentLinear);
        setFloatProgress(applyCardDetent(currentLinear * maxStep, maxStep));
        rafId = 0;
        return;
      }
      setRawLinear(currentLinear);
      setFloatProgress(applyCardDetent(currentLinear * maxStep, maxStep));
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      targetLinear = readTarget();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    targetLinear = readTarget();
    currentLinear = targetLinear;
    setRawLinear(currentLinear);
    setFloatProgress(applyCardDetent(currentLinear * maxStep, maxStep));

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [maxStep]);

  /* Responsive circular wheel geometry */
  const geometry = useMemo(() => {
    if (stageWidth < 640) {
      const cardW = Math.min(Math.max(stageWidth - 56, 250), 296);
      return { cardW, cardH: Math.round(cardW * 1.18), arcRadius: 560, angleStepDeg: 35 };
    }
    if (stageWidth < 1024) {
      return { cardW: 318, cardH: 382, arcRadius: 820, angleStepDeg: 28 };
    }
    if (stageWidth < 1360) {
      return { cardW: 344, cardH: 416, arcRadius: 1080, angleStepDeg: 25.5 };
    }
    return { cardW: 368, cardH: 444, arcRadius: 1200, angleStepDeg: 24.5 };
  }, [stageWidth]);

  /* Precompute crisp radial tick marks riding along the exact same circle */
  const ticks = useMemo(() => {
    const startAngle = -48;
    const endAngle = 48;
    const step = 0.8;
    const arr: Array<{ angle: number; norm: number }> = [];
    for (let a = startAngle; a <= endAngle + 0.001; a += step) {
      arr.push({
        angle: Number(a.toFixed(2)),
        norm: (a - startAngle) / (endAngle - startAngle),
      });
    }
    return arr;
  }, []);

  const activeIndex = Math.round(floatProgress);

  const scrollToCard = (idx: number) => {
    const el = trackRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = Math.max(rect.height - window.innerHeight, 1);
    const destY = sectionTop + (idx / maxStep) * scrollable;
    window.scrollTo({ top: destY, behavior: 'smooth' });
  };

  const scrollToDetail = (serviceId: string) => {
    const el = document.getElementById(serviceId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* Accessible static poster-card grid fallback when user prefers reduced motion */
  if (reducedMotion) {
    return (
      <section className="section-divider py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {servicesList.map((service, idx) => {
              const isOrange = idx === 0 || idx === 3;
              return (
                <article
                  key={service.id}
                  className="flex flex-col overflow-hidden rounded-[8px] border border-border-default bg-[#FFFFFF] text-[#000000] shadow-[var(--shadow-card)]"
                >
                  <div
                    className={`relative flex h-44 items-end justify-between overflow-hidden px-4 pt-4 ${
                      isOrange ? 'bg-[#FF5500]' : 'bg-[#000000]'
                    }`}
                  >
                    <span className="font-display text-[124px] font-bold leading-[0.76] tracking-[-0.07em] text-[#FFFFFF] tabular-nums">
                      {service.number}
                    </span>
                    <span className="mb-14 rounded-[3px] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#000000]">
                      {stepBadgeLabels[idx] || `Step ${idx + 1}`}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h2 className="font-display text-lg font-semibold leading-tight tracking-[-0.025em] text-[#000000]">
                        {service.title}
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-black/70">
                        {service.shortDescription}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToDetail(service.id)}
                      className="mt-5 inline-flex items-center gap-1.5 border-t border-black/12 pt-3 font-mono text-xs font-semibold text-[#000000] transition-colors hover:text-[#FF5500]"
                    >
                      View deliverables
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  /* Orange progress sweep threshold along the curved tick rail (sweeps smoothly left → right) */
  const tickSweepProgress = 0.24 + rawLinear * 0.68;

  return (
    <section
      ref={trackRef}
      aria-label="Interactive services arc showcase"
      className="section-divider relative isolate bg-bg-primary"
      style={{ height: `${count * 72}vh`, minHeight: '3400px' }}
    >
      {/* Sticky full-viewport arc stage */}
      <div
        ref={stageRef}
        className="sticky top-16 flex h-[calc(100svh-4rem)] w-full flex-col overflow-hidden bg-bg-primary"
      >
        {/* Slim top navigation strip with clickable service step numerals */}
        <div className="relative z-30 flex shrink-0 items-center justify-between gap-4 border-b border-border-subtle px-5 py-3.5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FF5500]" />
            <span className="eyebrow-label">All {servicesList.length} Services</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {servicesList.map((svc, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  aria-label={`Focus service ${svc.number}: ${svc.title}`}
                  className={`min-h-[32px] px-1 font-mono text-xs tabular-nums transition-colors ${
                    isCurrent
                      ? 'font-bold text-[#FF5500]'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {svc.number}
                </button>
              );
            })}
          </div>

          <span className="hidden font-mono text-xs text-text-muted tabular-nums md:inline">
            {servicesList[activeIndex]?.title}
          </span>
        </div>

        {/* Main Arc Track Canvas */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
          {/* Giant curved radial tick rail matching the reference video */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2"
            style={{
              width: `${geometry.arcRadius * 2}px`,
              height: `${geometry.arcRadius * 2}px`,
              marginTop: '-9px',
            }}
          >
            {ticks.map((tick) => {
              const isOrange = tick.norm <= tickSweepProgress;
              return (
                <span
                  key={tick.angle}
                  className="absolute left-1/2 top-0 block w-[2px] origin-bottom"
                  style={{
                    height: '18px',
                    transformOrigin: `50% ${geometry.arcRadius}px`,
                    transform: `translateX(-50%) rotate(${tick.angle}deg)`,
                    backgroundColor: isOrange ? '#FF5500' : 'var(--border-default)',
                    opacity: isOrange ? 0.9 : 0.45,
                    transition: 'background-color 140ms linear, opacity 140ms linear',
                  }}
                />
              );
            })}
          </div>

          {/* Orbiting poster service cards riding tangent along the curved tick rail */}
          <div className="relative z-10 flex h-full w-full items-center justify-center">
            {servicesList.map((service, idx) => {
              const delta = idx - floatProgress;
              const dist = Math.abs(delta);
              if (dist > 2.35) return null;

              const angleDeg = delta * geometry.angleStepDeg;
              const rad = (angleDeg * Math.PI) / 180;
              const xPx = Math.sin(rad) * geometry.arcRadius;
              const yPx = (1 - Math.cos(rad)) * geometry.arcRadius;

              const isCurrent = idx === activeIndex;
              const isOrangeHeader = idx === 0 || idx === 3;
              const opacity =
                dist <= 0.85 ? 1 : Math.max(0.18, 1 - (dist - 0.85) * 0.56);
              const scale = isCurrent ? 1 : Math.max(0.92, 1 - dist * 0.045);

              return (
                <article
                  key={service.id}
                  onClick={() => {
                    if (!isCurrent) scrollToCard(idx);
                  }}
                  aria-hidden={dist > 1.35}
                  className={`absolute flex flex-col overflow-hidden rounded-[8px] border bg-[#FFFFFF] text-[#000000] shadow-[0_28px_64px_-24px_rgba(0,0,0,0.5)] ${
                    isCurrent
                      ? 'z-20 border-black/15 dark:border-white/25'
                      : 'z-10 cursor-pointer border-black/12 dark:border-white/15'
                  }`}
                  style={{
                    width: `${geometry.cardW}px`,
                    height: `${geometry.cardH}px`,
                    transform: `translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(
                      1
                    )}px, 0) rotate(${angleDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                    opacity: Number(opacity.toFixed(3)),
                    willChange: 'transform, opacity',
                  }}
                >
                  {/* Top Monumental Number Poster Header Block */}
                  <div
                    className={`relative flex h-[50%] shrink-0 items-end justify-between overflow-hidden px-3.5 sm:px-5 ${
                      isOrangeHeader ? 'bg-[#FF5500]' : 'bg-[#000000]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="select-none font-display font-bold leading-[0.74] tracking-[-0.075em] text-[#FFFFFF] tabular-nums"
                      style={{
                        fontSize:
                          geometry.cardW < 300
                            ? '122px'
                            : geometry.cardW < 340
                              ? '146px'
                              : '164px',
                      }}
                    >
                      {service.number}
                    </span>

                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-[3px] bg-[#FFFFFF] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.02em] text-[#000000] sm:right-5">
                      {stepBadgeLabels[idx] || `Step ${idx + 1}`}
                    </span>
                  </div>

                  {/* Bottom Crisp Editorial Body */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
                    <div>
                      <h2 className="font-display text-[17px] font-semibold leading-[1.18] tracking-[-0.025em] text-[#000000] sm:text-[21px]">
                        {service.title}
                      </h2>
                      <p className="mt-2.5 text-[13px] leading-[1.58] text-black/72 sm:text-[14px]">
                        {service.shortDescription}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/12 pt-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          scrollToDetail(service.id);
                        }}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#000000] transition-colors hover:text-[#FF5500]"
                      >
                        Deliverables
                        <ArrowDownRight className="h-3.5 w-3.5" />
                      </button>

                      <Link
                        to={`/contact?service=${encodeURIComponent(service.title)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-display text-xs font-bold text-[#FF5500] transition-colors hover:text-[#000000]"
                      >
                        Enquire
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Slim bottom progress rail */}
        <div className="relative z-30 flex shrink-0 items-center justify-between gap-6 border-t border-border-subtle px-5 py-3.5 sm:px-8 lg:px-12">
          <div className="relative h-[2px] max-w-xs flex-1 overflow-hidden bg-border-subtle">
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-full origin-left bg-[#FF5500]"
              style={{
                transform: `scaleX(${Math.max(0.06, rawLinear).toFixed(4)})`,
              }}
            />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-muted">
            Scroll to move along arc
          </p>
        </div>
      </div>
    </section>
  );
}
