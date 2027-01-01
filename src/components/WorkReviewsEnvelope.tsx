import { Bell, Mail, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ClientReview {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  date: string;
  subject: string;
  quote: string;
  rating: number;
}

const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'rev-aura',
    name: 'Ananya Rao',
    initials: 'AR',
    role: 'Founder',
    company: 'Aura Skincare',
    date: 'Feb 2026',
    subject: 'Packaging & identity launch',
    quote:
      'Curve Studio transformed our serum line into a cohesive shelf system. Every box, bottle, and campaign frame felt calm, intentional, and unmistakably ours.',
    rating: 5,
  },
  {
    id: 'rev-botanica',
    name: 'Daniel Brooks',
    initials: 'DB',
    role: 'Head of Brand',
    company: 'Botanica Flora',
    date: 'Jan 2026',
    subject: 'Can design & campaign shoot',
    quote:
      'From first moodboard to final print cans, their direction made launch day effortless. Retailers noticed the packaging before we even finished our pitch.',
    rating: 5,
  },
  {
    id: 'rev-monolith',
    name: 'Meera Nair',
    initials: 'MN',
    role: 'Creative Director',
    company: 'Monolith Fashion',
    date: 'Dec 2025',
    subject: 'Outdoor campaign & lookbook',
    quote:
      'Sharp editorial instincts without any fluff. They captured our monochrome tailoring with real street presence and delivered every asset ahead of schedule.',
    rating: 5,
  },
  {
    id: 'rev-aether',
    name: 'Rohan Kulkarni',
    initials: 'RK',
    role: 'Product Lead',
    company: 'Aether Audio',
    date: 'Nov 2025',
    subject: 'Product showcase & website',
    quote:
      'Our website finally matches the precision of our hardware. Fast, clear, and thoughtfully structured—customers now spend twice as long exploring specs.',
    rating: 5,
  },
];

function clamp(v: number, min = 0, max = 1): number {
  return Math.min(Math.max(v, min), max);
}

/** Smoothly eases progress so motion feels physical and unhurried. */
function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function WorkReviewsEnvelope() {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) return;
    let rafId = 0;

    const update = () => {
      const el = runwayRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const raw = clamp(-rect.top / scrollable, 0, 1);
        setProgress(raw);
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion]);

  const count = CLIENT_REVIEWS.length;
  // Active index maps smoothly across the 4 reviews as user scrolls
  const activeIdx = Math.min(count - 1, Math.floor(progress * count * 0.999));
  // Remaining unread notes in the envelope tick down 4 -> 0 smoothly
  const exitedCount = CLIENT_REVIEWS.reduce((acc, _item, idx) => {
    const segStart = idx / count;
    const segEnd = (idx + 1) / count;
    const localP = clamp((progress - segStart) / (segEnd - segStart), 0, 1);
    return acc + (localP > 0.78 ? 1 : 0);
  }, 0);
  const remaining = Math.max(0, count - exitedCount);

  const jumpToReview = (index: number) => {
    const el = runwayRef.current;
    if (!el || typeof window === 'undefined') return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetProgress = (index + 0.36) / count;
    const top = window.scrollY + el.getBoundingClientRect().top + targetProgress * scrollable;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  // Reduced motion fallback: accessible, static 2x2 grid with all 4 reviews visible
  if (reducedMotion) {
    return (
      <section
        aria-label="Client reviews"
        className="border-t border-border-subtle bg-bg-secondary py-16 md:py-24"
      >
        <div className="container-studio">
          <div className="max-w-xl">
            <h2 className="font-display text-[clamp(2rem,4vw,3.15rem)] font-semibold leading-[1.06] tracking-[-0.038em] text-text-primary">
              Notes from our happy clients
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary md:text-[15px]">
              Real feedback from founders, brand leads, and product teams who partnered with Curve
              Studio.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {CLIENT_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="rounded-[20px] border border-border-default bg-surface-primary p-6 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF5500] font-display text-xs font-bold text-[#000000]">
                      {review.initials}
                    </span>
                    <div>
                      <p className="font-display text-sm font-semibold text-text-primary">
                        {review.name}
                      </p>
                      <p className="text-xs text-text-muted">
                        {review.role} · {review.company}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-[#FF5500]" aria-label="5 out of 5 stars">
                    {Array.from({ length: review.rating }).map((_, s) => (
                      <Star key={s} className="h-3.5 w-3.5" fill="currentColor" />
                    ))}
                  </div>
                </div>
                <p className="mt-4 font-display text-sm font-semibold text-text-primary">
                  {review.subject}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{review.quote}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={runwayRef}
      aria-label="Client reviews"
      className="relative h-[300vh] border-t border-border-subtle bg-bg-secondary"
    >
      <div className="sticky top-16 flex min-h-[calc(100vh-4rem)] items-center overflow-hidden py-8 md:py-12">
        <div className="container-studio">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* LEFT: Mail cover envelope with 4 scroll-driven review cards */}
            <div className="flex justify-center lg:col-span-6">
              <div className="relative h-[340px] w-full max-w-[440px] overflow-hidden rounded-[28px] border border-border-subtle bg-bg-primary shadow-[var(--shadow-card-hover)] sm:h-[400px] sm:max-w-[500px]">
                {/* Ambient warm orange corner glows inside the mail stage */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      'radial-gradient(60% 55% at 10% 8%, rgba(255, 85, 0, 0.22) 0%, transparent 65%), radial-gradient(58% 55% at 92% 10%, rgba(255, 85, 0, 0.14) 0%, transparent 68%)',
                  }}
                />

                {/* Top-left Bell notification -> remaining review count */}
                <div className="absolute left-5 top-5 z-40 flex items-center gap-2.5 sm:left-6 sm:top-6">
                  <div className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-text-primary text-bg-primary shadow-md">
                    <Bell className="h-4.5 w-4.5" fill="currentColor" />
                    <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#FF5500] px-1 py-0.5 font-mono text-[10px] font-bold leading-none text-[#000000] tabular-nums">
                      {count}
                    </span>
                  </div>
                  <span aria-hidden="true" className="font-mono text-xs text-text-muted">
                    →
                  </span>
                  <div
                    aria-live="polite"
                    className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-full border border-border-default bg-surface-primary px-2.5 font-mono text-sm font-semibold text-text-primary shadow-sm tabular-nums transition-transform duration-200"
                  >
                    {remaining}
                  </div>
                </div>

                {/* Envelope Back Interior Wall */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-5 bottom-0 top-[42%] rounded-t-[20px] border border-border-subtle bg-surface-primary sm:inset-x-7"
                />

                {/* Subtle stacked blank sheets behind active cards for depth */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-10 bottom-14 top-[30%] rotate-[2deg] rounded-[18px] border border-border-subtle bg-bg-primary/80 shadow-sm sm:inset-x-12"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-9 bottom-12 top-[33%] -rotate-[1.5deg] rounded-[18px] border border-border-subtle bg-bg-primary/90 shadow-sm sm:inset-x-11"
                />

                {/* 4 Scroll-Driven Review Cards Rising Out of the Mail Cover & Disappearing */}
                <div className="pointer-events-none absolute inset-x-6 bottom-6 top-[16%] z-20 sm:inset-x-9">
                  {CLIENT_REVIEWS.map((review, idx) => {
                    const segStart = idx / count;
                    const segEnd = (idx + 1) / count;
                    // Local progress inside this review's window (0 = tucked in pocket, 1 = exited & gone)
                    const localP = clamp((progress - segStart) / (segEnd - segStart), 0, 1);

                    // Continuous distance behind the active front slot (0 when active or exited)
                    const stackOrder = Math.max(0, idx - progress * count);
                    const restOffsetY = Math.min(stackOrder * 20, 46);
                    const restScale = Math.max(0.86, 1 - stackOrder * 0.042);

                    // Rising out phase (0 -> 0.48): slides smoothly upward out of the pocket
                    // Disappearing phase (0.56 -> 1.0): lifts higher & smoothly fades out
                    const riseOut = easeOutCubic(clamp(localP / 0.48, 0, 1));
                    const exitPhase = clamp((localP - 0.56) / 0.44, 0, 1);

                    const translateY = restOffsetY + riseOut * -34 + exitPhase * -185;
                    const rotateDeg =
                      (idx % 2 === 0 ? -1 : 1) * (riseOut * 1.4 + exitPhase * 5);

                    const scale = restScale * (1 - exitPhase * 0.08);
                    const opacity =
                      localP >= 0.99
                        ? 0
                        : localP > 0.56
                          ? Math.max(0, 1 - exitPhase * 1.2)
                          : Math.max(0.32, 1 - stackOrder * 0.24);

                    const isFront = idx === activeIdx;

                    return (
                      <article
                        key={review.id}
                        style={{
                          transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rotateDeg.toFixed(2)}deg)`,
                          opacity: Number(opacity.toFixed(3)),
                          zIndex: count - idx + (isFront ? 10 : 0),
                          willChange: 'transform, opacity',
                        }}
                        className="absolute inset-x-0 bottom-8 rounded-[18px] border border-border-default bg-surface-primary p-4 shadow-[var(--shadow-card-hover)] sm:bottom-10 sm:p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF5500] font-display text-xs font-bold text-[#000000]">
                              {review.initials}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="truncate font-display text-sm font-semibold text-text-primary">
                                  {review.name}
                                </p>
                                <Star
                                  className="h-3.5 w-3.5 shrink-0 text-[#FF5500]"
                                  fill="currentColor"
                                  aria-hidden="true"
                                />
                              </div>
                              <p className="truncate text-[11px] text-text-muted">
                                {review.company} · {review.date}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-text-muted tabular-nums">
                            0{idx + 1}/0{count}
                          </span>
                        </div>

                        <p className="mt-2.5 font-display text-[13px] font-semibold leading-snug text-text-primary sm:text-sm">
                          {review.subject}
                        </p>
                        <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
                          &ldquo;{review.quote}&rdquo;
                        </p>
                      </article>
                    );
                  })}
                </div>

                {/* Envelope Front V-Pocket Cover (masks the bottom half of resting cards) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 500 220"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[47%] w-full"
                >
                  {/* Soft lower wing shading */}
                  <polygon
                    points="0,22 250,126 500,22 500,220 0,220"
                    className="fill-bg-primary"
                  />
                  {/* Left fold crease */}
                  <polygon
                    points="0,22 250,126 0,220"
                    className="fill-bg-secondary"
                  />
                  {/* Right fold crease */}
                  <polygon
                    points="500,22 250,126 500,220"
                    className="fill-bg-secondary"
                  />
                  {/* Crisp V-seam outline */}
                  <polyline
                    points="0,22 250,126 500,22"
                    fill="none"
                    className="stroke-border-default"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Center Signal Orange Envelope Seal Icon */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[18%] left-1/2 z-40 flex h-12 w-12 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-[14px] bg-[#FF5500] text-[#000000] shadow-[var(--shadow-card-hover)] sm:h-14 sm:w-14"
                >
                  <Mail className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2.2} />
                </div>

                {/* Bottom edge fade for clean grounded frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-14 bg-gradient-to-t from-bg-primary/95 to-transparent"
                />
              </div>
            </div>

            {/* RIGHT: Editorial heading + synced live quote + interactive step selector */}
            <div className="lg:col-span-6">
              <p className="eyebrow-label">Client Reviews</p>
              <h2 className="mt-3 max-w-lg font-display text-[clamp(2rem,4.2vw,3.3rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-text-primary">
                Notes straight from our happy clients
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-text-secondary md:text-[15px]">
                Scroll down to lift each review out of the envelope—or scroll back up to tuck every
                note smoothly back in.
              </p>

              {/* Synced readable review readout */}
              <div className="mt-8 border-t border-border-subtle pt-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1 text-[#FF5500]" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="h-4 w-4" fill="currentColor" />
                    ))}
                  </div>
                  <span className="font-mono text-xs text-text-muted tabular-nums">
                    {remaining === 0
                      ? 'All 4 notes read'
                      : `${remaining} left in inbox`}
                  </span>
                </div>

                <blockquote className="mt-4 min-h-[84px] font-display text-lg font-medium leading-snug tracking-[-0.015em] text-text-primary sm:text-xl">
                  &ldquo;{CLIENT_REVIEWS[activeIdx].quote}&rdquo;
                </blockquote>

                <p className="mt-3 text-sm text-text-secondary">
                  <span className="font-semibold text-text-primary">
                    {CLIENT_REVIEWS[activeIdx].name}
                  </span>
                  <span className="mx-1.5 text-text-muted" aria-hidden="true">
                    ·
                  </span>
                  {CLIENT_REVIEWS[activeIdx].role}, {CLIENT_REVIEWS[activeIdx].company}
                </p>

                {/* Interactive jump controls synced to scroll progress */}
                <div
                  role="tablist"
                  aria-label="Jump to client review"
                  className="mt-6 flex flex-wrap items-center gap-2"
                >
                  {CLIENT_REVIEWS.map((review, idx) => {
                    const isSelected = idx === activeIdx;
                    return (
                      <button
                        key={review.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => jumpToReview(idx)}
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'border-[#FF5500] bg-[#FF5500] text-[#000000]'
                            : 'border-border-default bg-surface-primary text-text-secondary hover:border-[#FF5500] hover:text-text-primary'
                        }`}
                      >
                        <span className="font-mono tabular-nums">0{idx + 1}</span>
                        <span>{review.company}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
