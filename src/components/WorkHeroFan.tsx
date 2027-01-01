import { useEffect, useState } from 'react';
import { SafeImage } from './SafeImage.tsx';
import { Link } from '../lib/router.tsx';

export interface WorkHeroCard {
  id: string;
  label: string;
  image: string;
  alt: string;
  /** Offset from center card: -3 .. +3 */
  slot: number;
  tag?: {
    text: string;
    tone: 'accent' | 'contrast';
    positionClass: string;
  };
}

const HERO_FAN_CARDS: WorkHeroCard[] = [
  {
    id: 'verve-coffee',
    label: 'Verve Coffee',
    image: '/src/assets/images/reel_studio_coffee_1798716504863.jpg',
    alt: 'Verve Coffee artisan pour-over launch visual',
    slot: -3,
  },
  {
    id: 'aether-audio',
    label: 'Aether Audio',
    image: '/src/assets/images/work_brand_audio_1798714177925.jpg',
    alt: 'Aether Audio matte black headphones and speaker',
    slot: -2,
    tag: {
      text: '@curvestudio',
      tone: 'accent',
      positionClass: '-top-9 left-1/2 -translate-x-1/2 -rotate-[4deg]',
    },
  },
  {
    id: 'aura-skincare',
    label: 'Aura Skincare',
    image: '/src/assets/images/work_brand_skincare_1798714177268.jpg',
    alt: 'Aura Skincare minimalist serum packaging',
    slot: -1,
  },
  {
    id: 'monolith-fashion',
    label: 'Monolith Fashion',
    image: '/src/assets/images/work_brand_fashion_1798714177173.jpg',
    alt: 'Monolith Fashion editorial street billboard',
    slot: 0,
  },
  {
    id: 'botanica-flora',
    label: 'Botanica Flora',
    image: '/src/assets/images/work_brand_beverage_1798714177093.jpg',
    alt: 'Botanica Flora botanical drink packaging campaign',
    slot: 1,
  },
  {
    id: 'curve-web-archive',
    label: 'Editorial Web',
    image: '/src/assets/images/work_web_showcase_1798714178174.jpg',
    alt: 'Bold black white and orange editorial website layout',
    slot: 2,
    tag: {
      text: 'Selected Work',
      tone: 'contrast',
      positionClass: '-top-9 left-1/2 -translate-x-1/2 rotate-[4deg]',
    },
  },
  {
    id: 'curve-editions',
    label: 'Curve Editions',
    image: '/src/assets/images/showcase_books_pub_1797946609000.jpg',
    alt: 'Curve Editions print publications and books',
    slot: 3,
  },
];

interface WorkHeroFanProps {
  onSelectProject: (id: string) => void;
}

type FanPhase = 'idle' | 'center' | 'spread' | 'settled';

export function WorkHeroFan({ onSelectProject }: WorkHeroFanProps) {
  const [phase, setPhase] = useState<FanPhase>('idle');
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = useState(1280);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateSize = () => setViewportWidth(window.innerWidth);
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('settled');
      return;
    }

    const t1 = window.setTimeout(() => setPhase('center'), 90);
    const t2 = window.setTimeout(() => setPhase('spread'), 520);
    const t3 = window.setTimeout(() => setPhase('settled'), 980);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  // Responsive card geometry matching the fanned square-card arch from the video reference
  const cardSize = isMobile ? 116 : isTablet ? 156 : 196;
  const xStep = isMobile ? 54 : isTablet ? 94 : 132;
  const visibleOuter = isMobile ? 2 : 3;

  const isCenterVisible = phase === 'center' || phase === 'spread' || phase === 'settled';
  const isSpread = phase === 'spread' || phase === 'settled';
  const isSettled = phase === 'settled';

  return (
    <section className="relative overflow-hidden border-b border-border-subtle bg-bg-primary pb-16 pt-16 md:pb-24 md:pt-24">
      {/* Subtle monochrome/orange ambient floor glow behind the fanned deck */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(52% 42% at 50% 62%, rgba(255, 85, 0, 0.14) 0%, transparent 72%)',
        }}
      />

      <div className="container-studio relative z-10 flex flex-col items-center text-center">
        {/* Clean centered headline entering right away */}
        <h1 className="hero-enter max-w-3xl font-display text-[clamp(2.35rem,5.4vw,4.6rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-text-primary">
          A place to showcase
          <span className="block">our finest work.</span>
        </h1>

        {/* Fanned Deck Stage: Center pops in first, then wings deal left & right */}
        <div
          className="relative mt-12 flex w-full items-center justify-center md:mt-16"
          style={{
            height: `${cardSize + (isMobile ? 54 : 84)}px`,
            perspective: '1200px',
          }}
        >
          {HERO_FAN_CARDS.map((card) => {
            const absSlot = Math.abs(card.slot);
            if (absSlot > visibleOuter) return null;

            const isCenter = card.slot === 0;
            const isHovered = hoveredSlot === card.slot;

            // Horizontal fan offset: stacked at 0 until spread phase triggers
            const baseX = isSpread ? card.slot * xStep : 0;
            // Subtle arch curve: outer cards dip slightly lower than the center card
            const baseY = isSpread ? absSlot * absSlot * (isMobile ? 4.5 : 6.2) : isCenter ? 0 : 18;
            // Natural fan rotation echoing the reference video
            const baseRotate = isSpread ? card.slot * (isMobile ? 4.2 : 3.4) : 0;
            const baseScale = isCenter
              ? isCenterVisible
                ? isSpread
                  ? 1.03
                  : 1.08
                : 0.56
              : isSpread
                ? Math.max(0.86, 1.0 - absSlot * 0.038)
                : 0.7;

            const hoverNudge =
              hoveredSlot !== null && !isHovered
                ? card.slot > hoveredSlot
                  ? isMobile
                    ? 8
                    : 18
                  : isMobile
                    ? -8
                    : -18
                : 0;

            const finalX = baseX + hoverNudge;
            const finalY = isHovered ? baseY - 18 : baseY;
            const finalRotate = isHovered ? 0 : baseRotate;
            const finalScale = isHovered ? 1.12 : baseScale;
            const cardOpacity = isCenter
              ? isCenterVisible
                ? 1
                : 0
              : isSpread
                ? 1
                : 0;

            const staggerDelayMs = isCenter ? 0 : (absSlot - 1) * 55;
            const transitionTiming =
              isCenter && !isSpread
                ? 'cubic-bezier(0.22, 1.32, 0.36, 1)'
                : 'cubic-bezier(0.22, 1, 0.36, 1)';
            const cardTransition = isSettled
              ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease'
              : `transform 680ms ${transitionTiming} ${staggerDelayMs}ms, opacity 420ms ease ${staggerDelayMs}ms`;

            const zIndex = isHovered ? 40 : 20 - absSlot * 3;

            return (
              <div
                key={card.id}
                style={{
                  width: `${cardSize}px`,
                  height: `${cardSize}px`,
                  transform: `translate3d(${finalX.toFixed(1)}px, ${finalY.toFixed(1)}px, 0) scale(${finalScale.toFixed(3)}) rotate(${finalRotate.toFixed(2)}deg)`,
                  opacity: cardOpacity,
                  zIndex,
                  transition: cardTransition,
                  willChange: 'transform, opacity',
                }}
                className="absolute"
              >
                {/* Floating attribution pin above slots -2 and +2 */}
                {card.tag && !isMobile && (
                  <span
                    aria-hidden="true"
                    style={{
                      opacity: isSpread ? 1 : 0,
                      transform: `translateY(${isSpread ? 0 : 12}px) scale(${isSpread ? 1 : 0.85})`,
                      transition:
                        'transform 520ms cubic-bezier(0.22, 1.3, 0.36, 1) 260ms, opacity 420ms ease 260ms',
                    }}
                    className={`pointer-events-none absolute whitespace-nowrap rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-tight shadow-[var(--shadow-card)] ${
                      card.tag.tone === 'accent'
                        ? 'bg-[#FF5500] text-[#000000]'
                        : 'bg-text-primary text-bg-primary'
                    } ${card.tag.positionClass}`}
                  >
                    {card.tag.text}
                  </span>
                )}

                <button
                  type="button"
                  onMouseEnter={() => setHoveredSlot(card.slot)}
                  onMouseLeave={() => setHoveredSlot(null)}
                  onFocus={() => setHoveredSlot(card.slot)}
                  onBlur={() => setHoveredSlot(null)}
                  onClick={() => onSelectProject(card.id)}
                  aria-label={`Inspect ${card.label} showcase`}
                  className={`group relative block h-full w-full overflow-hidden rounded-[22px] border bg-surface-primary shadow-[var(--shadow-card-hover)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] ${
                    isHovered || (isCenter && !isSpread)
                      ? 'border-[#FF5500]'
                      : 'border-border-default/80'
                  }`}
                >
                  <SafeImage
                    src={card.image}
                    alt={card.alt}
                    fallbackLabel={card.label}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000]/70 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  />
                  <span className="pointer-events-none absolute inset-x-2.5 bottom-2.5 truncate rounded-lg bg-[#FFFFFF] px-2.5 py-1 text-center font-display text-[11px] font-semibold text-[#000000] opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
                    {card.label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Supporting copy + centered CTA pair settling in right after the fan opens */}
        <div
          style={{
            opacity: isSettled ? 1 : 0,
            transform: `translate3d(0, ${isSettled ? 0 : 18}px, 0)`,
            transition: 'opacity 520ms ease, transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="mt-6 flex flex-col items-center md:mt-8"
        >
          <p className="max-w-md text-sm leading-relaxed text-text-secondary md:text-[15px]">
            Brand identities, packaging campaigns, launch films, and digital products crafted by
            Curve Studio.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/contact" className="btn-primary min-h-[46px] rounded-full px-7">
              Start a project
            </Link>
            <Link to="/products" className="btn-secondary min-h-[46px] rounded-full px-6">
              Explore products
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
