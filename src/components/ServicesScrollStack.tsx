import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Link } from '../lib/router.tsx';
import { useSiteContent } from '../lib/SiteContentContext.tsx';

interface CardTheme {
  surface: string;
  ink: string;
  muted: string;
  rule: string;
  accentText: string;
  checkColor: string;
  btnClass: string;
  linkClass: string;
}

/* Strict 3-color alternating deck: Black, Orange, White */
const stackThemes: CardTheme[] = [
  {
    surface: 'bg-[#000000] border border-white/15',
    ink: 'text-[#FFFFFF]',
    muted: 'text-white/70',
    rule: 'border-white/15',
    accentText: 'text-[#FF5500]',
    checkColor: 'text-[#FF5500]',
    btnClass: 'btn-primary',
    linkClass: 'text-[#FFFFFF] hover:text-[#FF5500]',
  },
  {
    surface: 'bg-[#FF5500] border border-black/20',
    ink: 'text-[#000000]',
    muted: 'text-black/75',
    rule: 'border-black/20',
    accentText: 'text-[#000000]',
    checkColor: 'text-[#000000]',
    btnClass: 'btn-ink',
    linkClass: 'text-[#000000] hover:text-[#FFFFFF]',
  },
  {
    surface: 'bg-[#FFFFFF] border border-black/15',
    ink: 'text-[#000000]',
    muted: 'text-black/70',
    rule: 'border-black/15',
    accentText: 'text-[#FF5500]',
    checkColor: 'text-[#FF5500]',
    btnClass: 'btn-ink',
    linkClass: 'text-[#000000] hover:text-[#FF5500]',
  },
];

/**
 * Orionix-style Services sticky stacking scroll showcase.
 * - Left column stays pinned on desktop with a live animated numeral, active indicator,
 *   vertical orange progress rail, and clickable service jump list.
 * - Right column (full-width on mobile) stacks sticky cards that smoothly scale down
 *   and recede in depth as the next card glides over them during scrolling.
 */
export function ServicesScrollStack() {
  const { sitePages } = useSiteContent();
  const home = sitePages.home;
  const servicesList = sitePages.services.services;
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === 'undefined') return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const update = () => {
      const cards = cardRefs.current.filter((el): el is HTMLElement => Boolean(el));
      if (!cards.length) {
        rafId = 0;
        return;
      }

      const rect = section.getBoundingClientRect();
      const totalScroll = Math.max(rect.height - window.innerHeight, 1);
      const passed = Math.min(Math.max(-rect.top, 0), totalScroll);
      const sectionProgress = passed / totalScroll;

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleY(${Math.max(0.06, sectionProgress).toFixed(4)})`;
      }

      let currentIdx = 0;
      const anchorY = window.innerHeight * 0.34;

      cards.forEach((card, i) => {
        const cardRect = card.getBoundingClientRect();
        if (cardRect.top <= anchorY) {
          currentIdx = i;
        }

        if (reduced) {
          card.style.setProperty('--stack-depth', '0');
          return;
        }

        const next = cards[i + 1];
        if (!next) {
          card.style.setProperty('--stack-depth', '0');
          return;
        }

        const nextRect = next.getBoundingClientRect();
        const overlapPx = Math.max(0, cardRect.bottom - nextRect.top);
        const depth = Math.min(1, overlapPx / Math.max(cardRect.height * 0.92, 1));
        card.style.setProperty('--stack-depth', depth.toFixed(3));
      });

      setActiveIndex((prev) => (prev === currentIdx ? prev : currentIdx));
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
  }, [servicesList.length]);

  const jumpToCard = (idx: number) => {
    const el = cardRefs.current[idx];
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const activeService = servicesList[activeIndex] || servicesList[0];

  return (
    <section ref={sectionRef} className="section-divider relative isolate py-20 md:py-28">
      <div className="container-studio">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left Sticky Column — Orionix live scroll progress & index */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <p className="eyebrow-label">{home.servicesEyebrow}</p>
            <h2 className="mt-3 section-heading text-text-primary">
              {home.servicesHeading}
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-secondary md:text-[15px]">
              {home.servicesSubtitle}
            </p>

            {/* Live animated numeral & vertical orange scroll rail (desktop) */}
            <div className="mt-9 hidden items-stretch gap-5 lg:flex">
              <div className="relative w-[3px] shrink-0 overflow-hidden rounded-full bg-border-subtle">
                <div
                  ref={progressFillRef}
                  aria-hidden="true"
                  className="absolute inset-0 origin-top bg-[#FF5500]"
                  style={{ transform: 'scaleY(0.16)' }}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span
                    key={activeService.number}
                    className="hero-enter font-display text-5xl font-semibold leading-none tracking-[-0.05em] text-[#FF5500] tabular-nums"
                  >
                    {activeService.number}
                  </span>
                  <span className="font-mono text-sm text-text-muted tabular-nums">
                    / 0{servicesList.length}
                  </span>
                </div>

                <ul className="mt-6 space-y-2">
                  {servicesList.map((svc, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={svc.id}>
                        <button
                          type="button"
                          onClick={() => jumpToCard(idx)}
                          className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors ${
                            isActive
                              ? 'font-semibold text-text-primary'
                              : 'text-text-muted hover:text-text-primary'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                              isActive ? 'bg-[#FF5500]' : 'bg-border-default'
                            }`}
                          />
                          <span className="truncate">{svc.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <Link to="/services" className="btn-outline w-full sm:w-auto">
                {home.servicesCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Column (Full-width on mobile) — Sticky Stacking Service Cards */}
          <div className="space-y-6 pb-8 lg:col-span-8 lg:space-y-10">
            {/* Compact mobile sticky live counter bar */}
            <div className="sticky top-16 z-30 -mx-5 flex items-center justify-between border-y border-border-subtle bg-bg-primary/95 px-5 py-2.5 backdrop-blur-md lg:hidden">
              <span className="font-mono text-xs font-medium text-[#FF5500] tabular-nums">
                {activeService.number} / 0{servicesList.length}
              </span>
              <span className="truncate pl-4 font-display text-xs font-medium text-text-primary">
                {activeService.title}
              </span>
            </div>

            {servicesList.map((service, index) => {
              const theme = stackThemes[index % stackThemes.length];
              const cardStyle = {
                '--stack-top-mobile': `${108 + index * 8}px`,
                '--stack-top-desktop': `${96 + index * 14}px`,
                '--stack-depth': '0',
                zIndex: index + 1,
              } as CSSProperties;

              return (
                <article
                  key={service.id}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  style={cardStyle}
                  className={`orionix-stack-card p-6 sm:p-9 lg:p-11 ${theme.surface} ${theme.ink}`}
                >
                  <div className="flex items-center justify-between gap-4 border-b pb-5 border-current/15">
                    <span className={`font-mono text-xs font-semibold tracking-[0.08em] tabular-nums ${theme.accentText}`}>
                      {service.number} / 0{servicesList.length}
                    </span>
                    <span className={`font-mono text-xs ${theme.muted}`}>
                      Curve Studio
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-[clamp(1.65rem,3.4vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
                    {service.title}
                  </h3>

                  <p className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-[15px] md:text-base ${theme.muted}`}>
                    {service.description}
                  </p>

                  <div className={`mt-7 border-t pt-6 ${theme.rule}`}>
                    <p className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${theme.muted}`}>
                      Deliverables
                    </p>
                    <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm font-medium leading-snug"
                        >
                          <Check
                            aria-hidden="true"
                            className={`mt-0.5 h-4 w-4 shrink-0 ${theme.checkColor}`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      className={`${theme.btnClass} w-full sm:w-auto`}
                    >
                      Start this project
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/services#${service.id}`}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-semibold underline-offset-4 transition-colors hover:underline ${theme.linkClass}`}
                    >
                      Full details
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
