import { useEffect, useRef, useState } from 'react';
import { processSteps } from '../data/siteConfig.ts';

const stepFocusAreas: Record<string, string[]> = {
  '01': ['Goals & Context', 'Audience Research', 'Constraints Audit'],
  '02': ['Scope & Structure', 'Content Hierarchy', 'Technical Blueprint'],
  '03': ['Visual Identity', 'Typography Systems', 'Interactive Prototypes'],
  '04': ['Responsive Build', 'Web & Mobile Apps', 'Print Preparation'],
  '05': ['Real-World Polish', 'Performance Tuning', 'Long-Term Care'],
};

/**
 * Adds a gentle hold plateau around each integer step (0, 1, 2, 3, 4) so users
 * pause crisply on one clean step view before gliding smoothly to the next.
 */
function applyStepDetent(raw: number, maxStep: number): number {
  const clamped = Math.max(0, Math.min(maxStep, raw));
  const base = Math.floor(clamped);
  if (base >= maxStep) return maxStep;

  const t = clamped - base;
  const hold = 0.14;
  if (t <= hold) return base;
  if (t >= 1 - hold) return base + 1;

  const u = (t - hold) / (1 - 2 * hold);
  const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  return base + eased;
}

/**
 * Five sculptural monochrome geometric forms inspired by the reference video's
 * right-hand rotating objects, strictly using Black, White, and Signal Orange.
 */
function StepSculpture({
  index,
  delta,
  continuousAngle,
  idPrefix,
}: {
  index: number;
  delta: number;
  continuousAngle: number;
  idPrefix: string;
}) {
  const dist = Math.abs(delta);
  const opacity = dist <= 0.14 ? 1 : Math.max(0, 1 - (dist - 0.14) / 0.52);
  if (opacity <= 0.005) return null;

  const scale = 1 - Math.min(dist, 1) * 0.24;
  const yGlide = delta * 58;
  const spin = continuousAngle * (index % 2 === 0 ? 1 : -1) + delta * 36;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      style={{
        opacity: Number(opacity.toFixed(3)),
        transform: `translate3d(0, ${yGlide.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${(
          spin * 0.45
        ).toFixed(2)}deg)`,
        willChange: 'transform, opacity',
      }}
    >
      {index === 0 && (
        /* 01 Discover: Sculpted swirling turbine rosette */
        <svg viewBox="0 0 280 280" fill="none" className="h-full w-full">
          <defs>
            <radialGradient id={`${idPrefix}-sc-turb`} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="var(--text-primary)" stopOpacity="0.92" />
              <stop offset="65%" stopColor="var(--text-primary)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--text-primary)" stopOpacity="0.06" />
            </radialGradient>
          </defs>
          <g transform="translate(140 140)">
            {Array.from({ length: 10 }).map((_, i) => (
              <path
                key={i}
                d="M 0 -10 C 34 -22, 74 -58, 66 -116 C 18 -104, -10 -60, -4 -10 Z"
                fill={`url(#${idPrefix}-sc-turb)`}
                stroke="var(--border-default)"
                strokeWidth="0.9"
                transform={`rotate(${i * 36})`}
              />
            ))}
            <circle cx="0" cy="0" r="24" fill="var(--bg-primary)" stroke="#FF5500" strokeWidth="1.6" />
            <circle cx="0" cy="0" r="6" fill="#FF5500" />
          </g>
        </svg>
      )}

      {index === 1 && (
        /* 02 Define: Sharp 8-point architectural starburst */
        <svg viewBox="0 0 280 280" fill="none" className="h-full w-full">
          <defs>
            <linearGradient id={`${idPrefix}-sc-star`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--text-primary)" stopOpacity="0.94" />
              <stop offset="100%" stopColor="var(--text-primary)" stopOpacity="0.16" />
            </linearGradient>
          </defs>
          <g transform="translate(140 140)">
            {Array.from({ length: 8 }).map((_, i) => (
              <path
                key={i}
                d="M 0 -122 C 15 -72, 18 -36, 14 0 C 0 -8, -14 0, -14 0 C -18 -36, -15 -72, 0 -122 Z"
                fill={`url(#${idPrefix}-sc-star)`}
                stroke="var(--border-default)"
                strokeWidth="0.9"
                transform={`rotate(${i * 45})`}
              />
            ))}
            <circle cx="0" cy="0" r="20" fill="var(--bg-primary)" stroke="var(--text-primary)" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="6" fill="#FF5500" />
          </g>
        </svg>
      )}

      {index === 2 && (
        /* 03 Design: Ribbed twisted sculpted sphere */
        <svg viewBox="0 0 280 280" fill="none" className="h-full w-full">
          <defs>
            <radialGradient id={`${idPrefix}-sc-rib`} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="var(--text-primary)" stopOpacity="0.92" />
              <stop offset="68%" stopColor="var(--text-primary)" stopOpacity="0.24" />
              <stop offset="100%" stopColor="var(--bg-primary)" stopOpacity="0.08" />
            </radialGradient>
          </defs>
          <g transform="translate(140 140)">
            <circle cx="0" cy="0" r="108" fill={`url(#${idPrefix}-sc-rib)`} stroke="var(--border-default)" strokeWidth="1" />
            {Array.from({ length: 7 }).map((_, i) => {
              const rx = 20 + i * 13;
              return (
                <ellipse
                  key={i}
                  cx="0"
                  cy="0"
                  rx={rx}
                  ry="108"
                  fill="none"
                  stroke="var(--bg-primary)"
                  strokeWidth={i === 3 ? 4.8 : 3.2}
                  opacity={0.82}
                  transform="rotate(-28)"
                />
              );
            })}
            <ellipse
              cx="0"
              cy="0"
              rx="108"
              ry="18"
              fill="none"
              stroke="#FF5500"
              strokeWidth="1.7"
              transform="rotate(-28)"
            />
          </g>
        </svg>
      )}

      {index === 3 && (
        /* 04 Develop: Stacked eccentric stepped discs */
        <svg viewBox="0 0 280 280" fill="none" className="h-full w-full">
          <defs>
            <linearGradient id={`${idPrefix}-sc-disc`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--text-primary)" stopOpacity="0.88" />
              <stop offset="100%" stopColor="var(--text-primary)" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <g transform="translate(140 140)">
            {[
              { cy: 52, rx: 104, ry: 36, fill: `url(#${idPrefix}-sc-disc)` },
              { cy: 22, rx: 90, ry: 31, fill: 'var(--surface-primary)' },
              { cy: -8, rx: 76, ry: 27, fill: `url(#${idPrefix}-sc-disc)` },
              { cy: -38, rx: 60, ry: 22, fill: 'var(--surface-primary)' },
              { cy: -64, rx: 42, ry: 16, fill: `url(#${idPrefix}-sc-disc)` },
            ].map((layer, idx) => (
              <ellipse
                key={idx}
                cx={idx % 2 === 0 ? -4 : 5}
                cy={layer.cy}
                rx={layer.rx}
                ry={layer.ry}
                fill={layer.fill}
                stroke={idx === 2 ? '#FF5500' : 'var(--border-default)'}
                strokeWidth={idx === 2 ? 1.8 : 1.1}
              />
            ))}
          </g>
        </svg>
      )}

      {index === 4 && (
        /* 05 Improve: Interlocking orbital fin gyroscope */
        <svg viewBox="0 0 280 280" fill="none" className="h-full w-full">
          <defs>
            <linearGradient id={`${idPrefix}-sc-orb`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--text-primary)" stopOpacity="0.92" />
              <stop offset="100%" stopColor="var(--text-primary)" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <g transform="translate(140 140)">
            <ellipse
              cx="0"
              cy="0"
              rx="116"
              ry="32"
              fill={`url(#${idPrefix}-sc-orb)`}
              stroke="var(--border-default)"
              strokeWidth="1"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="116"
              ry="32"
              fill={`url(#${idPrefix}-sc-orb)`}
              stroke="var(--border-default)"
              strokeWidth="1"
              transform="rotate(60)"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="116"
              ry="32"
              fill="none"
              stroke="#FF5500"
              strokeWidth="1.9"
              transform="rotate(-60)"
            />
            <circle cx="0" cy="0" r="15" fill="var(--bg-primary)" stroke="var(--text-primary)" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="5.5" fill="#FF5500" />
          </g>
        </svg>
      )}
    </div>
  );
}

/**
 * Full-viewport sticky scroll-pinned Process showcase matching the reference video:
 * - Strict 3-column grid so the left rotating arc dial, center vertically gliding copy,
 *   and right morphing monochrome sculpture never overlap or collapse at any screen size.
 * - Gentle detent curve holds each step crisply in focus with zero stacked ghost text,
 *   then glides the outgoing step cleanly up out of view as the next rises from below.
 */
export function ProcessDialScroll() {
  const trackRef = useRef<HTMLElement | null>(null);
  const [floatProgress, setFloatProgress] = useState(0); // eased 0 .. count - 1
  const [rawLinear, setRawLinear] = useState(0); // linear 0 .. 1 for progress bar
  const [reducedMotion, setReducedMotion] = useState(false);

  const count = processSteps.length;
  const maxStep = count - 1;
  const angleStepDeg = 28;
  const wheelRadius = 320; // arc circle radius for left dial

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
      currentLinear += diff * 0.16;
      if (Math.abs(diff) < 0.0008) {
        currentLinear = targetLinear;
        setRawLinear(currentLinear);
        setFloatProgress(applyStepDetent(currentLinear * maxStep, maxStep));
        rafId = 0;
        return;
      }
      setRawLinear(currentLinear);
      setFloatProgress(applyStepDetent(currentLinear * maxStep, maxStep));
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      targetLinear = readTarget();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    targetLinear = readTarget();
    currentLinear = targetLinear;
    setRawLinear(currentLinear);
    setFloatProgress(applyStepDetent(currentLinear * maxStep, maxStep));

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [maxStep]);

  const activeIndex = Math.round(floatProgress);

  const scrollToStep = (stepIdx: number) => {
    const el = trackRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = Math.max(rect.height - window.innerHeight, 1);
    const destY = sectionTop + (stepIdx / maxStep) * scrollable;
    window.scrollTo({ top: destY, behavior: 'smooth' });
  };

  /* Accessible static fallback when user prefers reduced motion */
  if (reducedMotion) {
    return (
      <section className="section-divider py-20 md:py-28">
        <div className="container-studio">
          <p className="eyebrow-label">Process</p>
          <h2 className="mt-3 section-heading text-text-primary">
            From idea to reality, in five clear steps.
          </h2>
          <div className="mt-10 divide-y divide-border-subtle border-y border-border-subtle">
            {processSteps.map((step) => {
              const tags = stepFocusAreas[step.number] || [];
              return (
                <div
                  key={step.number}
                  className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-baseline"
                >
                  <span className="font-mono text-sm font-semibold text-[#FF5500] tabular-nums md:col-span-2">
                    {step.number}
                  </span>
                  <div className="md:col-span-10">
                    <h3 className="font-display text-2xl font-semibold tracking-[-0.03em] text-text-primary">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary md:text-[15px]">
                      {step.description}
                    </p>
                    <p className="mt-3 font-mono text-xs text-text-muted">
                      {tags.join('  ·  ')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  const continuousAngle = floatProgress * 64;

  return (
    <section
      ref={trackRef}
      aria-label="Our five-step process"
      className="section-divider relative isolate bg-bg-primary"
      style={{ height: `${count * 88}vh`, minHeight: '3500px' }}
    >
      {/* Sticky full-viewport stage */}
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] w-full flex-col overflow-hidden bg-bg-primary">
        {/* Subtle left ambient radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(36% 52% at 0% 50%, var(--spotlight-edge) 0%, transparent 74%)',
          }}
        />

        {/* Slim top header row — full width with consistent edge padding */}
        <div className="relative z-20 flex shrink-0 items-center justify-between gap-4 border-b border-border-subtle px-5 py-3.5 sm:px-8 lg:px-12 lg:py-4">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FF5500]" />
            <span className="eyebrow-label">Process</span>
          </div>

          {/* Mobile/tablet clickable numeral dial strip */}
          <div className="flex items-center gap-3 lg:hidden">
            {processSteps.map((step, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => scrollToStep(idx)}
                  aria-label={`Jump to step ${step.number}: ${step.title}`}
                  className={`min-h-[32px] px-1 font-mono text-xs tabular-nums transition-colors ${
                    isCurrent
                      ? 'font-bold text-[#FF5500]'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {step.number}
                </button>
              );
            })}
          </div>

          <span className="hidden font-mono text-xs text-text-muted tabular-nums lg:inline">
            {processSteps[activeIndex]?.number} / 0{count}
          </span>
        </div>

        {/* Main Stage: Clean stacked mobile layout / Non-overlapping 3-column desktop grid */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(200px,21vw)_minmax(0,1fr)_minmax(240px,27vw)] lg:items-stretch">
          {/* Desktop Column 1: Rotating Arc Dial anchored mathematically inside Column 1 */}
          <div className="relative hidden overflow-visible lg:block">
            <div
              className="pointer-events-none absolute top-1/2 -translate-y-1/2"
              style={{
                width: `${wheelRadius * 2}px`,
                height: `${wheelRadius * 2}px`,
                /* Right edge of the arc sits cleanly 86px inside Column 1's right boundary */
                right: '86px',
              }}
            >
              {/* Thin circular orbit ring */}
              <svg
                viewBox={`0 0 ${wheelRadius * 2} ${wheelRadius * 2}`}
                className="h-full w-full"
                fill="none"
              >
                <circle
                  cx={wheelRadius}
                  cy={wheelRadius}
                  r={wheelRadius - 1}
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                />
              </svg>

              {/* Fixed Signal Orange active dot at 3 o'clock on the arc */}
              <span
                aria-hidden="true"
                className="absolute right-[-5px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[#FF5500]"
                style={{ boxShadow: '0 0 0 6px rgba(255, 85, 0, 0.16)' }}
              />

              {/* Rotating clickable step numerals positioned outside the arc */}
              {processSteps.map((step, idx) => {
                const delta = idx - floatProgress;
                const angleDeg = delta * angleStepDeg;
                const angleRad = (angleDeg * Math.PI) / 180;
                const distFromActive = Math.abs(delta);
                const x = wheelRadius + Math.cos(angleRad) * (wheelRadius + 38);
                const y = wheelRadius + Math.sin(angleRad) * (wheelRadius + 38);
                const isNear = distFromActive < 2.25;
                const isCurrent = idx === activeIndex;
                const opacity = isNear ? Math.max(0, 1 - distFromActive * 0.44) : 0;

                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    aria-label={`Jump to step ${step.number}: ${step.title}`}
                    className="pointer-events-auto absolute font-display tabular-nums transition-colors duration-200 focus-visible:outline-2"
                    style={{
                      left: `${x.toFixed(1)}px`,
                      top: `${y.toFixed(1)}px`,
                      opacity: Number(opacity.toFixed(3)),
                      transform: `translate(-50%, -50%) rotate(${(angleDeg * 0.45).toFixed(
                        1
                      )}deg) scale(${(isCurrent ? 1.16 : 0.92).toFixed(2)})`,
                      color: isCurrent ? 'var(--text-primary)' : 'var(--text-muted)',
                      fontSize: isCurrent ? '1.25rem' : '0.98rem',
                      fontWeight: isCurrent ? 600 : 400,
                      visibility: isNear ? 'visible' : 'hidden',
                    }}
                  >
                    {step.number}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Sculpture Band (dedicated non-overlapping flex slot above text on < lg) */}
          <div className="relative mx-auto mt-5 flex h-[132px] w-[132px] shrink-0 items-center justify-center sm:mt-8 sm:h-[168px] sm:w-[168px] lg:hidden">
            {processSteps.map((step, idx) => (
              <StepSculpture
                key={step.number}
                index={idx}
                delta={idx - floatProgress}
                continuousAngle={continuousAngle}
                idPrefix="mob"
              />
            ))}
          </div>

          {/* Column 2 (Desktop Center / Mobile Main): Full-height open vertical glide stage */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-6 sm:px-10 lg:px-8 xl:px-14">
            {processSteps.map((step, idx) => {
              const delta = idx - floatProgress;
              const dist = Math.abs(delta);
              /* Wide vertical glide across the stage so outgoing & incoming layers never stack on top of each other */
              const opacity = dist <= 0.12 ? 1 : Math.max(0, 1 - (dist - 0.12) / 0.38);
              const isVisible = opacity > 0.005;
              const blurPx = dist <= 0.08 ? 0 : Math.min(4, (dist - 0.08) * 6.5);
              const scale = Math.max(0.96, 1 - dist * 0.04);
              const focusTags = stepFocusAreas[step.number] || [];

              return (
                <article
                  key={step.number}
                  aria-hidden={idx !== activeIndex}
                  className="absolute inset-x-0 flex items-center justify-center px-6 sm:px-10 lg:px-8 xl:px-14"
                  style={{
                    transform: `translate3d(0, ${(delta * 52).toFixed(2)}vh, 0) scale(${scale.toFixed(
                      3
                    )})`,
                    opacity: Number(opacity.toFixed(3)),
                    filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                    pointerEvents: idx === activeIndex ? 'auto' : 'none',
                    visibility: isVisible ? 'visible' : 'hidden',
                    willChange: 'transform, opacity',
                  }}
                >
                  <div className="w-full max-w-[520px] text-center lg:text-left">
                    <p className="font-mono text-xs font-semibold text-[#FF5500] tabular-nums lg:hidden">
                      Step {step.number} / 0{count}
                    </p>
                    <h2 className="mt-2 font-display text-[clamp(2.25rem,5vw,4.35rem)] font-semibold leading-[1.03] tracking-[-0.042em] text-text-primary lg:mt-0">
                      {step.title}
                      <span className="text-[#FF5500]">.</span>
                    </h2>
                    <p className="mx-auto mt-4 max-w-[460px] text-[15px] leading-[1.65] text-text-secondary sm:mt-5 sm:text-base lg:mx-0 lg:text-[17px]">
                      {step.description}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-border-subtle pt-4 font-mono text-xs text-text-muted lg:mt-7 lg:justify-start lg:pt-5">
                      {focusTags.map((tag, tagIdx) => (
                        <span key={tag} className="inline-flex items-center gap-3">
                          <span className="text-text-secondary">{tag}</span>
                          {tagIdx < focusTags.length - 1 && (
                            <span aria-hidden="true" className="text-[#FF5500]">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Column 3: Right Sculptural Morphing Object with generous breathing room */}
          <div className="relative hidden items-center justify-end overflow-visible lg:flex">
            <div className="relative mr-[-18px] h-[270px] w-[270px] xl:mr-[-34px] xl:h-[340px] xl:w-[340px] 2xl:mr-[-24px] 2xl:h-[380px] 2xl:w-[380px]">
              {processSteps.map((step, idx) => (
                <StepSculpture
                  key={step.number}
                  index={idx}
                  delta={idx - floatProgress}
                  continuousAngle={continuousAngle}
                  idPrefix="desk"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Slim bottom progress rail */}
        <div className="relative z-20 flex shrink-0 items-center justify-between gap-6 border-t border-border-subtle px-5 py-3.5 sm:px-8 lg:px-12 lg:py-4">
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
            Scroll to rotate steps
          </p>
        </div>
      </div>
    </section>
  );
}
