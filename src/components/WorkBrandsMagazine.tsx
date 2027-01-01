import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Heart,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router.tsx';
import { SafeImage } from './SafeImage.tsx';

export interface MagazineBrandItem {
  id: string;
  brand: string;
  discipline: string;
  year: string;
  image: string;
  alt: string;
  summary: string;
  deliverables: string[];
}

interface WorkBrandsMagazineProps {
  items: MagazineBrandItem[];
  onSelectProject: (id: string) => void;
}

const HEADER_OFFSET_PX = 64;
const SINGLE_FLIP_MS = 860;
const WHEEL_COOLDOWN_MS = 880;
const CURVE_STRIPS = 8; // Nested hinged strips for real foldable GSM paper bend

function clamp(v: number, min = 0, max = 1): number {
  return Math.min(Math.max(v, min), max);
}

/** Natural hand-turned paper easing: tactile peel, silky glide, feather-soft settle. */
function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return reduced;
}

function useViewportTier(): 'mobile' | 'tablet' | 'desktop' {
  const [tier, setTier] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setTier('mobile');
      else if (w < 1024) setTier('tablet');
      else setTier('desktop');
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);
  return tier;
}

/**
 * Computes physically believable world angles (0..180 deg) across S hinged strips
 * so the sheet bends like real foldable magazine paper:
 * - Lifting off right stack: outer edge peels upward first while spine stays flat
 * - Mid-sweep: soft bowed cylindrical arch over the gutter
 * - Settling onto left stack: spine touches down first while outer edge curls gently flat
 */
function computeStripAngles(p: number, isCover: boolean): number[] {
  const clampedP = clamp(p, 0, 1);
  const baseTheta = easeInOutCubic(clampedP) * 180;
  const wave = Math.sin(clampedP * Math.PI);
  const peelDirection = Math.cos(clampedP * Math.PI * 0.94);

  // Inner coated pages bend fluidly (soft GSM stock); covers stay noticeably stiffer
  const maxPeelDeg = isCover ? 26 : 64;
  const maxArchDeg = isCover ? 6 : 16;

  const angles: number[] = [];
  for (let s = 0; s < CURVE_STRIPS; s++) {
    const t = s / (CURVE_STRIPS - 1);
    const peelOffset = maxPeelDeg * wave * peelDirection * t ** 1.28;
    const archOffset = maxArchDeg * wave * Math.sin(t * Math.PI);
    const theta = clamp(baseTheta + peelOffset + archOffset, 0, 180);
    angles.push(theta);
  }
  return angles;
}

/** Soft binding crease shadow along the center gutter of every paper face. */
function SpineShadow({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 z-20 w-5 sm:w-10 md:w-14"
      style={{
        [side === 'left' ? 'right' : 'left']: 0,
        background:
          side === 'left'
            ? 'linear-gradient(to left, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.1) 36%, transparent 100%)'
            : 'linear-gradient(to right, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.1) 36%, transparent 100%)',
      }}
    />
  );
}

/** Layered paper page-block thickness peeking cleanly outside the open spread. */
function PaperEdgeStack({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-[3px] w-[5px] sm:w-[7px] ${
        side === 'left' ? '-left-[5px] sm:-left-[7px] rounded-l-[3px]' : '-right-[5px] sm:-right-[7px] rounded-r-[3px]'
      }`}
      style={{
        backgroundImage:
          side === 'left'
            ? 'repeating-linear-gradient(to right, #FFFFFF 0px, #FFFFFF 1px, rgba(0,0,0,0.22) 1.5px, #FFFFFF 2.2px)'
            : 'repeating-linear-gradient(to left, #FFFFFF 0px, #FFFFFF 1px, rgba(0,0,0,0.22) 1.5px, #FFFFFF 2.2px)',
        opacity: 0.72,
      }}
    />
  );
}

/** Front hardcover face ("Brands we work with"). */
function FrontCoverFace() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[2px] rounded-r-[8px] bg-[#0A0A0A] p-3.5 text-[#FFFFFF] sm:rounded-r-[10px] sm:p-6 lg:p-9">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(85% 80% at 88% 12%, rgba(255,85,0,0.32) 0%, transparent 62%), linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 45%, rgba(0,0,0,0.46) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-[#000000] via-[#1C1C1C] to-transparent sm:w-3"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-2 w-[1px] bg-[#FFFFFF]/15 sm:left-3"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[7px] uppercase tracking-[0.18em] text-[#FFFFFF]/65 sm:text-[9px] lg:text-[10px]">
          Curve Studio
        </span>
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#FF5500] text-[#000000] sm:h-6 sm:w-6 lg:h-7 lg:w-7">
          <Heart className="h-2.5 w-2.5 sm:h-3 sm:w-3 lg:h-3.5 lg:w-3.5" fill="currentColor" />
        </span>
      </div>

      <div className="relative z-10 my-auto">
        <p className="font-mono text-[7px] uppercase tracking-[0.2em] text-[#FF5500] sm:text-[9px] lg:text-[10px]">
          Issue 01 · 2026
        </p>
        <h3 className="mt-1.5 font-display text-[clamp(1.05rem,3vw,2.75rem)] font-semibold leading-[0.98] tracking-[-0.042em] text-[#FFFFFF] sm:mt-2">
          Brands we work <span className="text-[#FF5500]">with.</span>
        </h3>
        <p className="mt-2 hidden max-w-[280px] text-[11px] leading-relaxed text-[#FFFFFF]/65 sm:block lg:text-xs">
          Selected identities, packaging systems, campaigns, and digital launches.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[#FFFFFF]/15 pt-2 font-mono text-[7px] uppercase tracking-[0.16em] text-[#FFFFFF]/55 sm:pt-3 sm:text-[9px] lg:text-[10px]">
        <span>Scroll to open</span>
        <span className="text-[#FF5500]">01—07</span>
      </div>
    </div>
  );
}

/** Back hardcover face (closes cleanly over the left stack). */
function BackCoverFace() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[8px] rounded-r-[2px] bg-[#0A0A0A] p-3.5 text-[#FFFFFF] sm:rounded-l-[10px] sm:p-6 lg:p-9">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(80% 75% at 15% 85%, rgba(255,85,0,0.24) 0%, transparent 62%), linear-gradient(225deg, rgba(255,255,255,0.06) 0%, transparent 50%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-[#000000] via-[#1C1C1C] to-transparent sm:w-3"
      />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[7px] uppercase tracking-[0.18em] text-[#FFFFFF]/55 sm:text-[9px] lg:text-[10px]">
          End of Issue
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#FF5500] sm:h-2 sm:w-2" />
      </div>

      <div className="relative z-10 my-auto text-center">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF5500] text-[#000000] shadow-lg sm:h-9 sm:w-9 lg:h-10 lg:w-10">
          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="currentColor" />
        </span>
        <p className="mt-2.5 font-display text-base font-semibold tracking-[-0.035em] text-[#FFFFFF] sm:mt-3.5 sm:text-2xl lg:text-3xl">
          Curve Studio
        </p>
        <p className="mx-auto mt-1.5 max-w-[230px] text-[9px] leading-relaxed text-[#FFFFFF]/62 sm:text-xs">
          Scroll down once more to continue to brand films &amp; reels.
        </p>
        <div className="mt-3 flex justify-center sm:mt-4">
          <Link
            to="/contact"
            className="inline-flex items-center gap-1 rounded-full bg-[#FF5500] px-2.5 py-1 font-display text-[9px] font-semibold text-[#000000] transition-transform hover:scale-[1.03] sm:px-4 sm:py-1.5 sm:text-xs"
          >
            Start project
            <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </Link>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[#FFFFFF]/12 pt-2 font-mono text-[7px] uppercase tracking-[0.16em] text-[#FFFFFF]/45 sm:pt-3 sm:text-[9px] lg:text-[10px]">
        <span>2026 Edition</span>
        <span>curvestudio.in</span>
      </div>
    </div>
  );
}

/** Crisp Contents index page (left side of open spread). */
function ContentsPageFace({
  items,
  onJumpToBrand,
}: {
  items: MagazineBrandItem[];
  onJumpToBrand: (brandIndex: number) => void;
}) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[6px] bg-[#FFFFFF] px-3 py-2.5 text-[#000000] sm:rounded-l-[8px] sm:px-6 sm:py-5 lg:px-9 lg:py-7">
      <SpineShadow side="left" />

      <div className="relative z-10 flex items-baseline justify-between border-b border-[#000000]/12 pb-1.5 sm:pb-2.5">
        <h3 className="font-display text-[clamp(0.85rem,2.2vw,2rem)] font-medium leading-none tracking-[-0.035em] text-[#000000]">
          Contents
        </h3>
        <span className="font-mono text-[7px] uppercase tracking-[0.14em] text-[#FF5500] sm:text-[9px] lg:text-[10px]">
          2026
        </span>
      </div>

      <ol className="relative z-10 my-auto divide-y divide-[#000000]/8 py-0.5 sm:py-1">
        {items.map((item, idx) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onJumpToBrand(idx)}
              className="group flex w-full items-center justify-between gap-1.5 py-[2.5px] text-left transition-colors hover:text-[#FF5500] sm:gap-2.5 sm:py-[4px] lg:py-[6px]"
            >
              <span className="flex min-w-0 items-baseline gap-1.5 sm:gap-2">
                <span className="font-mono text-[7px] font-medium text-[#FF5500] tabular-nums sm:text-[9px] lg:text-[10px]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="truncate font-display text-[8.5px] font-medium leading-tight text-[#000000] transition-colors group-hover:text-[#FF5500] sm:text-[11px] lg:text-[13px]">
                  {item.brand}
                </span>
              </span>
              <span className="hidden truncate font-mono text-[8px] uppercase tracking-[0.08em] text-[#000000]/42 lg:inline">
                {item.discipline}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="relative z-10 flex items-center justify-between border-t border-[#000000]/10 pt-1 font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#000000]/42 sm:pt-2 sm:text-[9px]">
        <span>p. 01</span>
        <span className="hidden sm:inline">Click brand to jump</span>
      </div>
    </div>
  );
}

/** Hero opening right spread ("Every brand tells a story."). */
function IntroSpreadFace({ heroImage }: { heroImage: string }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[6px] bg-[#000000] p-3 text-[#FFFFFF] sm:rounded-r-[8px] sm:p-6 lg:p-9">
      <SafeImage
        src={heroImage}
        alt="Curve Studio editorial brand spread"
        fallbackLabel="Curve Studio"
        className="absolute inset-0 h-full w-full object-cover opacity-82"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#000000]/82 via-[#000000]/32 to-[#000000]/22"
      />
      <SpineShadow side="right" />

      <div className="relative z-10 flex items-center justify-between">
        <span className="rounded bg-[#000000]/65 px-1.5 py-0.5 font-mono text-[6.5px] uppercase tracking-[0.16em] text-[#FFFFFF] backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-[9px]">
          Vol. 01
        </span>
      </div>

      <div className="relative z-10 my-auto">
        <p className="font-display text-[clamp(0.95rem,2.8vw,2.65rem)] font-semibold leading-[0.98] tracking-[-0.042em] text-[#FFFFFF] drop-shadow-md">
          Every brand
          <span className="block">tells a story.</span>
        </p>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-2">
        <p className="hidden max-w-[220px] text-[10px] leading-snug text-[#FFFFFF]/85 sm:block lg:text-xs">
          Identities, campaigns &amp; digital products crafted with clarity.
        </p>
        <span className="shrink-0 rounded-full bg-[#FF5500] px-2 py-0.5 font-mono text-[7px] font-bold uppercase tracking-[0.12em] text-[#000000] sm:px-3 sm:py-1 sm:text-[9px]">
          Turn page
        </span>
      </div>
    </div>
  );
}

/** Left editorial story face for a brand case study. */
function BrandStoryFace({
  item,
  index,
  total,
  onSelectProject,
}: {
  item: MagazineBrandItem;
  index: number;
  total: number;
  onSelectProject: (id: string) => void;
}) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[6px] bg-[#FFFFFF] px-3 py-2.5 text-[#000000] sm:rounded-l-[8px] sm:px-6 sm:py-5 lg:px-9 lg:py-7">
      <SpineShadow side="left" />

      <div className="relative z-10 flex items-center justify-between border-b border-[#000000]/12 pb-1.5 sm:pb-2.5">
        <span className="font-mono text-[7px] font-medium uppercase tracking-[0.14em] text-[#FF5500] sm:text-[9px] lg:text-[10px]">
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span className="font-mono text-[7px] text-[#000000]/45 tabular-nums sm:text-[9px] lg:text-[10px]">
          {item.year}
        </span>
      </div>

      <div className="relative z-10 my-auto py-1 sm:py-2">
        <p className="truncate font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#000000]/50 sm:text-[9px]">
          {item.discipline}
        </p>
        <h3 className="mt-1 font-display text-[clamp(0.88rem,2.3vw,2.15rem)] font-semibold leading-[1.03] tracking-[-0.036em] text-[#000000]">
          {item.brand}
        </h3>
        <p className="mt-1.5 line-clamp-3 text-[8px] leading-[1.35] text-[#000000]/72 sm:mt-2 sm:text-[11px] sm:leading-relaxed lg:text-[13px]">
          {item.summary}
        </p>

        <div className="mt-3 hidden flex-wrap gap-1.5 border-t border-[#000000]/10 pt-2.5 lg:flex">
          {item.deliverables.map((d) => (
            <span
              key={d}
              className="rounded-md bg-[#000000]/[0.05] px-2 py-0.5 font-mono text-[9px] text-[#000000]/78"
            >
              {d}
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-1.5 pt-1">
        <button
          type="button"
          onClick={() => onSelectProject(item.id)}
          className="inline-flex items-center gap-1 rounded-full bg-[#000000] px-2 py-1 font-display text-[8px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#FF5500] hover:text-[#000000] sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-[11px]"
        >
          Inspect
          <ArrowUpRight className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
        </button>
        <span className="font-mono text-[7px] text-[#000000]/42 tabular-nums sm:text-[9px]">
          p. {String(index * 2 + 2).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}

/** Right full-bleed photographic plate face for a brand case study. */
function BrandVisualFace({
  item,
  index,
  onSelectProject,
}: {
  item: MagazineBrandItem;
  index: number;
  onSelectProject: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelectProject(item.id)}
      aria-label={`Inspect ${item.brand} project`}
      className="group relative block h-full w-full overflow-hidden rounded-r-[6px] bg-[#000000] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] sm:rounded-r-[8px]"
    >
      <SafeImage
        src={item.image}
        alt={item.alt}
        fallbackLabel={item.brand}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000]/76 via-transparent to-[#000000]/16"
      />
      <SpineShadow side="right" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-2.5 sm:p-5 lg:p-7">
        <div className="min-w-0">
          <span className="font-mono text-[6.5px] uppercase tracking-[0.16em] text-[#FF5500] sm:text-[9px]">
            {String(index + 1).padStart(2, '0')} · Plate
          </span>
          <p className="truncate font-display text-[11px] font-semibold leading-tight tracking-[-0.03em] text-[#FFFFFF] sm:text-base lg:text-xl">
            {item.brand}
          </p>
        </div>
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF] text-[#000000] shadow-md transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#FF5500] sm:h-7 sm:w-7 lg:h-8 lg:w-8">
          <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 lg:h-4 lg:w-4" />
        </span>
      </div>
    </button>
  );
}

/** Final inside-left editorial colophon. */
function ClosingNoteFace() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[6px] bg-[#FFFFFF] px-3 py-2.5 text-[#000000] sm:rounded-l-[8px] sm:px-6 sm:py-5 lg:px-9 lg:py-7">
      <SpineShadow side="left" />

      <div className="relative z-10 flex items-center justify-between border-b border-[#000000]/12 pb-1.5 sm:pb-2.5">
        <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-[#000000]/45 sm:text-[10px]">
          Colophon
        </span>
        <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-[#FF5500] sm:text-[10px]">
          2026
        </span>
      </div>

      <div className="relative z-10 my-auto">
        <h3 className="font-display text-[clamp(0.88rem,2.4vw,2.25rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#000000]">
          Built to stand out on every{' '}
          <span className="text-[#FF5500]">shelf &amp; screen.</span>
        </h3>
        <p className="mt-2 hidden max-w-[270px] text-[11px] leading-relaxed text-[#000000]/68 sm:block lg:text-[13px]">
          Every project pairs sharp strategy, tactile craft, and production-ready execution.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[#000000]/10 pt-1 font-mono text-[6.5px] uppercase tracking-[0.12em] text-[#000000]/42 sm:pt-2 sm:text-[9px]">
        <span>Fin.</span>
        <span>Scroll to close</span>
      </div>
    </div>
  );
}

/** Final right visual leaf before flipping closed to the Back Cover. */
function ClosingVisualFace() {
  return (
    <div className="relative flex h-full w-full flex-col justify-end overflow-hidden rounded-r-[6px] bg-[#000000] p-3 text-[#FFFFFF] sm:rounded-r-[8px] sm:p-6 lg:p-9">
      <SafeImage
        src="/src/assets/images/work_web_showcase_1798714178174.jpg"
        alt="Curve Studio editorial showcase closing frame"
        fallbackLabel="Curve Studio"
        className="absolute inset-0 h-full w-full object-cover opacity-78"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000]/84 via-[#000000]/28 to-transparent"
      />
      <SpineShadow side="right" />

      <div className="relative z-10">
        <p className="font-mono text-[7px] uppercase tracking-[0.18em] text-[#FF5500] sm:text-[10px]">
          Next Section
        </p>
        <p className="mt-0.5 font-display text-sm font-semibold leading-tight tracking-[-0.035em] text-[#FFFFFF] sm:text-xl lg:text-3xl">
          Motion &amp; Brand Films
        </p>
      </div>
    </div>
  );
}

/**
 * Renders one physical magazine sheet as a nested S-curved multi-strip 3D mesh
 * while turning, mimicking thin foldable GSM paper lifted by a human hand.
 */
function CurvedTurningSheet({
  flip,
  isCover,
  frontContent,
  backContent,
  zIndex,
}: {
  flip: number;
  isCover: boolean;
  frontContent: React.ReactNode;
  backContent: React.ReactNode;
  zIndex: number;
}) {
  const angles = computeStripAngles(flip, isCover);
  const wave = Math.sin(flip * Math.PI);

  // Build recursive nested vertical strips from outer tip (S-1) inward to spine (0)
  const renderStrip = (s: number): React.ReactNode => {
    const absAngle = angles[s];
    const prevAngle = s === 0 ? 0 : angles[s - 1];
    const relY = -(absAngle - prevAngle);
    const rad = (absAngle * Math.PI) / 180;

    // Physically plausible specular light & fold shadow on each bent paper strip
    // Strips angled ~35-55 deg or ~125-145 deg catch overhead studio glare
    const lightGlare = Math.pow(Math.max(0, Math.abs(Math.sin(rad * 2))), 1.4) * 0.38 * wave;
    const edgeShade = Math.abs(Math.sin(rad)) * 0.24 * wave;
    // Slight crease darkening right along the inner fold next to the spine
    const bendDelta = Math.abs(absAngle - prevAngle);
    const foldShadow = Math.min(0.32, bendDelta * 0.015);

    const stripWidthStyle = s === 0 ? `${100 / CURVE_STRIPS}%` : '100%';
    const leftOffsetStyle = s === 0 ? '0%' : '100%';

    // Exact sliced viewport inside the clipped strip window
    const frontShiftPct = -s * 100;
    const backShiftPct = -(CURVE_STRIPS - 1 - s) * 100;

    return (
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: leftOffsetStyle,
          width: stripWidthStyle,
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
          transform: `rotateY(${relY.toFixed(2)}deg)`,
          willChange: 'transform',
        }}
      >
        {/* Front Face Slice (+0.9px bleed eliminates hairline cracks between strips) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: 'calc(100% + 0.9px)',
            overflow: 'hidden',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${frontShiftPct}%`,
              width: `${CURVE_STRIPS * 100}%`,
            }}
          >
            {frontContent}
          </div>
          {/* Curved paper specular sheen & dynamic crease shadow */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: `linear-gradient(90deg, rgba(0,0,0,${foldShadow.toFixed(3)}) 0%, rgba(255,255,255,${lightGlare.toFixed(3)}) 52%, rgba(0,0,0,${edgeShade.toFixed(3)}) 100%)`,
            }}
          />
        </div>

        {/* Back Face Slice (mirrored so text reads cleanly left-to-right on left stack) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: 'calc(100% + 0.9px)',
            overflow: 'hidden',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${backShiftPct}%`,
              width: `${CURVE_STRIPS * 100}%`,
            }}
          >
            {backContent}
          </div>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: `linear-gradient(270deg, rgba(0,0,0,${foldShadow.toFixed(3)}) 0%, rgba(255,255,255,${lightGlare.toFixed(3)}) 52%, rgba(0,0,0,${edgeShade.toFixed(3)}) 100%)`,
            }}
          />
        </div>

        {/* Nest next strip cleanly along the right seam */}
        {s < CURVE_STRIPS - 1 ? renderStrip(s + 1) : null}
      </div>
    );
  };

  return (
    <div
      style={{
        left: '50%',
        width: '50%',
        transformStyle: 'preserve-3d',
        transform: `translate3d(0, 0, ${(2 + wave * 6).toFixed(2)}px)`,
        zIndex,
      }}
      className="pointer-events-none absolute inset-y-0"
    >
      {renderStrip(0)}
    </div>
  );
}

export function WorkBrandsMagazine({
  items,
  onSelectProject,
}: WorkBrandsMagazineProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const tier = useViewportTier();

  const brandItems = useMemo(() => items.slice(0, 7), [items]);
  const totalSheets = brandItems.length + 3; // Cover + Intro + 7 brands + Closing/BackCover

  const [targetPage, setTargetPage] = useState(0);
  const [animCursor, setAnimCursor] = useState(0);

  const targetPageRef = useRef(0);
  const animCursorRef = useRef(0);
  const rafRef = useRef(0);
  const lastWheelFlipAtRef = useRef(0);
  const lastEntrySnapAtRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const startFlipAnimation = useCallback((destination: number) => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);

    const startVal = animCursorRef.current;
    const distance = Math.abs(destination - startVal);
    if (distance < 0.001) {
      animCursorRef.current = destination;
      setAnimCursor(destination);
      return;
    }

    const durationMs =
      distance <= 1.05 ? SINGLE_FLIP_MS : Math.min(1500, SINGLE_FLIP_MS + (distance - 1) * 160);
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = clamp(elapsed / durationMs, 0, 1);
      // Slight gentle linear-dominant blend gives a fluid, natural hand-flipped paper feel
      const eased = easeInOutCubic(t);
      const next = startVal + (destination - startVal) * eased;
      animCursorRef.current = next;
      setAnimCursor(next);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        animCursorRef.current = destination;
        setAnimCursor(destination);
        rafRef.current = 0;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, []);

  const goToPage = useCallback(
    (nextPage: number) => {
      const clamped = Math.round(clamp(nextPage, 0, totalSheets));
      targetPageRef.current = clamped;
      setTargetPage(clamped);
      startFlipAnimation(clamped);
    },
    [startFlipAnimation, totalSheets],
  );

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Smoothly fit Section 2 into the viewport when entering by scroll
  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) return;
    const el = sectionRef.current;
    if (!el) return;

    let wasIntersecting = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const isNow = entry.isIntersecting;
        if (isNow && !wasIntersecting) {
          const rect = el.getBoundingClientRect();
          const now = performance.now();
          if (now - lastEntrySnapAtRef.current > 650) {
            const distFromTop = Math.abs(rect.top - HEADER_OFFSET_PX);
            if (distFromTop > 18 && distFromTop < window.innerHeight * 0.72) {
              lastEntrySnapAtRef.current = now;
              const targetY = window.scrollY + rect.top - HEADER_OFFSET_PX;
              window.scrollTo({ top: targetY, behavior: 'smooth' });
            }
          }
        }
        wasIntersecting = isNow;
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  // One scroll = One complete curved magazine flip (unlocks naturally at Front/Back Cover)
  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) return;

    const isPinned = (): boolean => {
      const el = sectionRef.current;
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      return Math.abs(rect.top - HEADER_OFFSET_PX) <= 68;
    };

    const alignSectionExact = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (Math.abs(rect.top - HEADER_OFFSET_PX) > 4) {
        window.scrollTo({
          top: window.scrollY + rect.top - HEADER_OFFSET_PX,
          behavior: 'smooth',
        });
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();

      const goingDown = e.deltaY > 10;
      const goingUp = e.deltaY < -10;
      if (!goingDown && !goingUp) return;

      if (document.querySelector('[role="dialog"]')) return;

      const pinned = isPinned();
      const enteringFromTop =
        goingDown &&
        ((rect.top > HEADER_OFFSET_PX + 8 && rect.top < window.innerHeight * 0.65) ||
          (rect.top < HEADER_OFFSET_PX - 68 && rect.bottom > window.innerHeight * 0.55));
      const enteringFromBottom =
        goingUp && rect.top < HEADER_OFFSET_PX - 8 && rect.bottom > window.innerHeight * 0.4;

      if (enteringFromTop && targetPageRef.current < totalSheets) {
        e.preventDefault();
        lastWheelFlipAtRef.current = performance.now();
        alignSectionExact();
        return;
      }

      if (enteringFromBottom && targetPageRef.current > 0) {
        e.preventDefault();
        lastWheelFlipAtRef.current = performance.now();
        alignSectionExact();
        return;
      }

      if (!pinned) return;

      const cur = targetPageRef.current;
      const now = performance.now();

      if (goingDown) {
        if (cur >= totalSheets) return; // Closed Back Cover -> release into next section
        e.preventDefault();
        if (now - lastWheelFlipAtRef.current >= WHEEL_COOLDOWN_MS) {
          lastWheelFlipAtRef.current = now;
          alignSectionExact();
          goToPage(cur + 1);
        }
      } else if (goingUp) {
        if (cur <= 0) return; // Closed Front Cover -> release back to Hero
        e.preventDefault();
        if (now - lastWheelFlipAtRef.current >= WHEEL_COOLDOWN_MS) {
          lastWheelFlipAtRef.current = now;
          alignSectionExact();
          goToPage(cur - 1);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isPinned()) return;
      if (document.querySelector('[role="dialog"]')) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.key === 'ArrowDown' || e.key === 'PageDown') && targetPageRef.current < totalSheets) {
        e.preventDefault();
        goToPage(targetPageRef.current + 1);
      } else if ((e.key === 'ArrowUp' || e.key === 'PageUp') && targetPageRef.current > 0) {
        e.preventDefault();
        goToPage(targetPageRef.current - 1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (!isPinned()) {
        touchStartYRef.current = null;
        return;
      }
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const startY = touchStartYRef.current;
      touchStartYRef.current = null;
      if (startY === null || !isPinned()) return;
      if (document.querySelector('[role="dialog"]')) return;
      const endY = e.changedTouches[0]?.clientY ?? startY;
      const deltaY = startY - endY;
      if (Math.abs(deltaY) < 38) return;

      const cur = targetPageRef.current;
      if (deltaY > 0 && cur < totalSheets) {
        goToPage(cur + 1);
      } else if (deltaY < 0 && cur > 0) {
        goToPage(cur - 1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [goToPage, reducedMotion, totalSheets]);

  // Responsive 2-page spread ratio so BOTH left & right sides fit crisply on mobile, tablet, & desktop
  const openRatio = tier === 'mobile' ? 1.56 : tier === 'tablet' ? 2.22 : 2.74;
  const maxStageHeightVh = tier === 'mobile' ? 52 : tier === 'tablet' ? 54 : 58;
  const bookWidthCss =
    tier === 'mobile'
      ? `min(94vw, calc(${maxStageHeightVh}vh * ${openRatio}))`
      : `min(92vw, 1180px, calc(${maxStageHeightVh}vh * ${openRatio}))`;

  // Build every physical sheet's front & back contents
  const sheetFaces = useMemo(
    () =>
      Array.from({ length: totalSheets }, (_, i) => {
        if (i === 0) {
          return {
            isCover: true,
            front: <FrontCoverFace />,
            back: (
              <ContentsPageFace
                items={brandItems}
                onJumpToBrand={(idx) => goToPage(idx + 2)}
              />
            ),
          };
        }
        if (i === 1) {
          return {
            isCover: false,
            front: (
              <IntroSpreadFace
                heroImage={
                  brandItems[0]?.image ||
                  '/src/assets/images/work_brand_beverage_1798714177093.jpg'
                }
              />
            ),
            back: brandItems[0] ? (
              <BrandStoryFace
                item={brandItems[0]}
                index={0}
                total={brandItems.length}
                onSelectProject={onSelectProject}
              />
            ) : null,
          };
        }
        if (i >= 2 && i <= brandItems.length) {
          const prevBrand = brandItems[i - 2];
          const nextBrand = brandItems[i - 1];
          return {
            isCover: false,
            front: prevBrand ? (
              <BrandVisualFace
                item={prevBrand}
                index={i - 2}
                onSelectProject={onSelectProject}
              />
            ) : null,
            back: nextBrand ? (
              <BrandStoryFace
                item={nextBrand}
                index={i - 1}
                total={brandItems.length}
                onSelectProject={onSelectProject}
              />
            ) : null,
          };
        }
        if (i === brandItems.length + 1) {
          const lastBrand = brandItems[brandItems.length - 1];
          return {
            isCover: false,
            front: lastBrand ? (
              <BrandVisualFace
                item={lastBrand}
                index={brandItems.length - 1}
                onSelectProject={onSelectProject}
              />
            ) : null,
            back: <ClosingNoteFace />,
          };
        }
        return {
          isCover: true,
          front: <ClosingVisualFace />,
          back: <BackCoverFace />,
        };
      }),
    [brandItems, goToPage, onSelectProject, totalSheets],
  );

  const sheetFlips = Array.from({ length: totalSheets }, (_, i) => clamp(animCursor - i, 0, 1));
  const openShift = easeInOutCubic(sheetFlips[0]);
  const closeShift = easeInOutCubic(sheetFlips[totalSheets - 1]);
  // Closed Front Cover centered (-25%), Open 2-Page Spread centered (0%), Closed Back Cover centered (+25%)
  const bookCenterOffsetPct = (openShift - 1) * 25 + closeShift * 25;

  const activeTurnIdx = Math.min(totalSheets - 1, Math.floor(animCursor));
  const activeTurnT = clamp(animCursor - activeTurnIdx, 0, 1);
  const turnWave = Math.sin(activeTurnT * Math.PI);
  const castShadowOpacity = activeTurnT > 0.005 && activeTurnT < 0.995 ? turnWave * 0.44 : 0;

  // Determine exact flat resting top faces for left and right stacks
  const topRightIdx = sheetFlips.findIndex((f) => f <= 0.001);
  const topLeftIdx = (() => {
    for (let k = totalSheets - 1; k >= 0; k--) {
      if (sheetFlips[k] >= 0.999) return k;
    }
    return -1;
  })();

  const progressRatio = totalSheets > 0 ? animCursor / totalSheets : 0;
  const activeLabel =
    targetPage === 0
      ? 'Cover'
      : targetPage === 1
        ? 'Contents'
        : targetPage === totalSheets
          ? 'Back Cover'
          : targetPage === totalSheets - 1
            ? 'Colophon'
            : brandItems[targetPage - 2]?.brand || 'Lookbook';

  if (reducedMotion) {
    return (
      <section className="bg-[#000000] py-20 text-[#FFFFFF]">
        <div className="container-studio">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF5500]">
            Brands we work with
          </p>
          <h2 className="mt-2 font-display text-[clamp(2rem,4vw,3.15rem)] font-semibold tracking-[-0.04em]">
            Selected Lookbook
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProject(item.id)}
                className="group overflow-hidden rounded-[18px] border border-[#FFFFFF]/12 bg-[#0A0A0A] text-left transition-colors hover:border-[#FF5500]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.alt}
                    fallbackLabel={item.brand}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF5500]">
                    {item.discipline}
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
                    {item.brand}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#FFFFFF]/65">{item.summary}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Brands we work with interactive foldable lookbook magazine"
      className="relative flex h-[calc(100vh-4rem)] min-h-[500px] w-full flex-col justify-between overflow-hidden bg-[#000000] px-3 py-5 text-[#FFFFFF] sm:px-8 sm:py-7 lg:px-12"
    >
      {/* Overhead studio tabletop lighting matching video reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(64% 58% at 50% 48%, rgba(255,255,255,0.12) 0%, rgba(14,14,14,0.92) 66%, #000000 100%), radial-gradient(40% 34% at 50% 8%, rgba(255,85,0,0.18) 0%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] border-t border-[#FFFFFF]/[0.05] opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.72) 100%)',
        }}
      />

      {/* Minimal Header Bar (Skip to reels button removed cleanly) */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1260px] items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 rotate-[6deg] items-center justify-center rounded-lg bg-[#FF5500] text-[#000000]"
          >
            <Heart className="h-4 w-4" fill="currentColor" />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold leading-none tracking-[-0.02em] text-[#FFFFFF] sm:text-base">
              Brands we work with
            </h2>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#FFFFFF]/55 sm:text-[10px]">
              Scroll down to flip pages
            </p>
          </div>
        </div>

        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]/55 tabular-nums">
          Vol. 01 · 2026
        </span>
      </div>

      {/* Unified Two-Page Rectangular Magazine Stage (Desktop, Tablet & Mobile!) */}
      <div className="relative z-20 flex flex-1 items-center justify-center py-2">
        <div
          className="relative flex w-full items-center justify-center"
          style={{
            perspective: tier === 'mobile' ? '1400px' : '2200px',
            perspectiveOrigin: '50% 36%',
          }}
        >
          <div
            className="relative"
            style={{
              width: bookWidthCss,
              aspectRatio: `${openRatio} / 1`,
              transformStyle: 'preserve-3d',
              transform: `translate3d(${bookCenterOffsetPct.toFixed(2)}%, 0, 0) rotateX(${tier === 'mobile' ? '6' : '8'}deg)`,
              willChange: 'transform',
            }}
          >
            {/* Grounded studio tabletop shadow underneath the magazine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-5 left-0 right-0 h-10 rounded-full bg-[#000000] blur-xl sm:-bottom-7 sm:h-14 sm:blur-2xl"
              style={{
                opacity: 0.92,
                transform: `scaleX(${(0.54 + openShift * 0.46 - closeShift * 0.46).toFixed(3)})`,
                transformOrigin: `${closeShift > 0.2 ? '25%' : openShift < 0.8 ? '75%' : '50%'} center`,
              }}
            />

            {/* Hardcover outer casing & layered paper block edges */}
            <div
              aria-hidden="true"
              style={{ opacity: openShift * (1 - closeShift) }}
              className="pointer-events-none absolute -inset-[3px] rounded-[9px] border border-[#FFFFFF]/12 bg-[#111111] shadow-[0_36px_80px_-24px_rgba(0,0,0,0.96)] sm:-inset-[5px] sm:rounded-[12px]"
            >
              <PaperEdgeStack side="left" />
              <PaperEdgeStack side="right" />
            </div>

            {/* Center binding gutter crease */}
            <div
              aria-hidden="true"
              style={{ opacity: Math.max(0.22, openShift * (1 - closeShift)) }}
              className="pointer-events-none absolute inset-y-0 left-1/2 z-[150] w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#000000]/55 via-[#000000]/82 to-[#000000]/55 sm:w-[3px]"
            />

            {/* Dynamic shadow cast by the turning curved sheet onto resting left/right pages */}
            <div
              aria-hidden="true"
              style={{
                opacity: castShadowOpacity * openShift,
                background:
                  'linear-gradient(to left, rgba(0,0,0,0.56) 0%, rgba(0,0,0,0.18) 54%, transparent 100%)',
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-[80] w-1/2 rounded-l-[6px] sm:rounded-l-[8px]"
            />
            <div
              aria-hidden="true"
              style={{
                opacity: castShadowOpacity * (1 - closeShift),
                background:
                  'linear-gradient(to right, rgba(0,0,0,0.56) 0%, rgba(0,0,0,0.18) 54%, transparent 100%)',
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-[80] w-1/2 rounded-r-[6px] sm:rounded-r-[8px]"
            />

            {/* Static crisp interactive LEFT top resting page */}
            {topLeftIdx >= 0 && sheetFaces[topLeftIdx] && (
              <div
                style={{
                  left: 0,
                  width: '50%',
                  zIndex: 15,
                }}
                className="absolute inset-y-0 overflow-hidden rounded-l-[6px] shadow-[-6px_10px_28px_-14px_rgba(0,0,0,0.75)] sm:rounded-l-[8px]"
              >
                {sheetFaces[topLeftIdx].back}
              </div>
            )}

            {/* Static crisp interactive RIGHT top resting page */}
            {topRightIdx >= 0 && sheetFaces[topRightIdx] && (
              <div
                style={{
                  left: '50%',
                  width: '50%',
                  zIndex: 15,
                }}
                className="absolute inset-y-0 overflow-hidden rounded-r-[6px] shadow-[6px_10px_28px_-14px_rgba(0,0,0,0.75)] sm:rounded-r-[8px]"
              >
                {sheetFaces[topRightIdx].front}
              </div>
            )}

            {/* Active turning sheets rendered with REAL foldable multi-strip GSM paper curl! */}
            {sheetFaces.map((face, i) => {
              const flip = sheetFlips[i];
              if (flip <= 0.001 || flip >= 0.999) return null;
              const isLeft = flip >= 0.5;
              const zIndex = isLeft ? 100 + i : 100 + (totalSheets - i);

              return (
                <CurvedTurningSheet
                  key={`turning-${i}`}
                  flip={flip}
                  isCover={face.isCover}
                  frontContent={face.front}
                  backContent={face.back}
                  zIndex={zIndex}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Page Indicator & Controls */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1180px] items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-[#FFFFFF]/72 tabular-nums">
            {String(targetPage + 1).padStart(2, '0')} / {String(totalSheets + 1).padStart(2, '0')}
          </span>
          <span className="text-xs text-[#FFFFFF]/55">{activeLabel}</span>
        </div>

        <div className="hidden h-[2px] flex-1 max-w-[280px] overflow-hidden rounded-full bg-[#FFFFFF]/16 sm:block">
          <div
            className="h-full bg-[#FF5500]"
            style={{
              width: `${(progressRatio * 100).toFixed(1)}%`,
              willChange: 'width',
            }}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goToPage(targetPage - 1)}
            disabled={targetPage <= 0}
            aria-label="Previous magazine page"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#FFFFFF]/22 bg-[#000000]/60 text-[#FFFFFF] transition-colors hover:border-[#FF5500] hover:text-[#FF5500] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => goToPage(targetPage + 1)}
            disabled={targetPage >= totalSheets}
            aria-label="Next magazine page"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#FFFFFF]/22 bg-[#000000]/60 text-[#FFFFFF] transition-colors hover:border-[#FF5500] hover:text-[#FF5500] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
