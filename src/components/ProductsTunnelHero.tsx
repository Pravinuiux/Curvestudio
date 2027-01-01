import { ArrowDown, ArrowRight } from 'lucide-react';
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router.tsx';
import { useSiteContent } from '../lib/SiteContentContext.tsx';

interface TunnelTile {
  src: string;
  alt: string;
  label: string;
  col: number; // 1-indexed grid column
  row: number; // 1-indexed grid row
}

// Wall geometry (exact 90° flush architectural corridor)
const WALL_W = 1280; // corridor width
const WALL_H = 780; // corridor height
const WALL_D = 2800; // corridor depth (7 bays of 400px)

// Ceiling tiles (5 cols x 7 depth rows; row 1 = closest to camera, row 7 = deepest)
const baseCeilingTiles: TunnelTile[] = [
  {
    src: '/src/assets/images/product_website_template_1797932038089.jpg',
    alt: 'Website template preview',
    label: 'Websites',
    col: 5,
    row: 1,
  },
  {
    src: '/src/assets/images/product_book_edition_1797932040419.jpg',
    alt: 'Editorial book edition',
    label: 'Books',
    col: 3,
    row: 2,
  },
  {
    src: '/src/assets/images/product_printables_kit_1797932041144.jpg',
    alt: 'Printable kit preview',
    label: 'Printables',
    col: 1,
    row: 3,
  },
  {
    src: '/src/assets/images/product_website_commerce_1797932038735.jpg',
    alt: 'Commerce website preview',
    label: 'Commerce',
    col: 4,
    row: 4,
  },
];

// Floor tiles (5 cols x 7 depth rows; row 7 = closest to camera, row 1 = deepest)
const baseFloorTiles: TunnelTile[] = [
  {
    src: '/src/assets/images/hero_curve_studio_1797932038504.jpg',
    alt: 'Curve Studio showcase',
    label: 'Studio',
    col: 2,
    row: 7,
  },
  {
    src: '/src/assets/images/mobile_app_hero_clean_1798305210847.jpg',
    alt: 'Mobile app interface preview',
    label: 'Mobile Apps',
    col: 3,
    row: 6,
  },
  {
    src: '/src/assets/images/product_printables_kit_1797932041144.jpg',
    alt: 'Printable planner pack',
    label: 'Planners',
    col: 4,
    row: 4,
  },
  {
    src: '/src/assets/images/showcase_books_pub_1797946609000.jpg',
    alt: 'Digital publication edition',
    label: 'Publications',
    col: 2,
    row: 3,
  },
];

// Left wall tiles (7 depth cols x 3 height rows; col 1 = closest to camera, col 7 = deepest)
const baseLeftTiles: TunnelTile[] = [
  {
    src: '/src/assets/images/product_mobile_app_1797932040338.jpg',
    alt: 'Mobile application mockup',
    label: 'Apps',
    col: 1,
    row: 2,
  },
  {
    src: '/src/assets/images/showcase_books_pub_1797946609000.jpg',
    alt: 'Book layout showcase',
    label: 'Books',
    col: 2,
    row: 1,
  },
  {
    src: '/src/assets/images/product_website_template_1797932038089.jpg',
    alt: 'Responsive website layout',
    label: 'Websites',
    col: 3,
    row: 3,
  },
  {
    src: '/src/assets/images/product_book_edition_1797932040419.jpg',
    alt: 'Print edition book',
    label: 'Editions',
    col: 5,
    row: 2,
  },
];

// Right wall tiles (7 depth cols x 3 height rows; col 7 = closest to camera, col 1 = deepest)
const baseRightTiles: TunnelTile[] = [
  {
    src: '/assets/aistudio/icon.png_f488a975.png',
    alt: 'Featured mobile app icon',
    label: 'Curve App',
    col: 7,
    row: 2,
  },
  {
    src: '/src/assets/images/product_website_commerce_1797932038735.jpg',
    alt: 'Commerce site design',
    label: 'Commerce',
    col: 6,
    row: 3,
  },
  {
    src: '/src/assets/images/mobile_app_hero_clean_1798305210847.jpg',
    alt: 'Mobile app UI system',
    label: 'UI Kits',
    col: 5,
    row: 1,
  },
  {
    src: '/src/assets/images/hero_curve_studio_1797932038504.jpg',
    alt: 'Studio digital products',
    label: 'Products',
    col: 3,
    row: 2,
  },
];

/** Renders a single product image tile flat inside its 3D corridor grid cell */
function WallTile({ tile, rotateInner = 0 }: { tile: TunnelTile; rotateInner?: number }) {
  return (
    <div
      className="relative overflow-hidden border border-border-default/60 bg-surface-primary"
      style={{ gridColumn: tile.col, gridRow: tile.row }}
    >
      <img
        src={tile.src}
        alt={tile.alt}
        loading="eager"
        className="h-full w-full object-cover"
        style={rotateInner ? { transform: `rotate(${rotateInner}deg)` } : undefined}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border border-[#FF5500]/25"
      />
    </div>
  );
}

/**
 * Products Page Section 1 — 3D Infinite Perspective Grid Tunnel Hero
 * Modeled after the uploaded reference image:
 * - Four wireframe grid walls (ceiling, floor, left, right) converging to a central vanishing point
 * - Product wall tiles live-editable from the owner-only Admin Panel
 * - Smooth GPU-accelerated scroll animation that flies the camera deeper into the tunnel
 */
export function ProductsTunnelHero() {
  const { siteConfig, sitePages } = useSiteContent();
  const productsCopy = sitePages.products;
  const trackRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0); // smoothed 0 .. 1
  const [pointer, setPointer] = useState({ x: 0, y: 0 }); // -1 .. 1 parallax
  const [reducedMotion, setReducedMotion] = useState(false);

  const { ceilingTiles, floorTiles, leftTiles, rightTiles } = useMemo(() => {
    const remote = siteConfig.tunnelTiles;
    const merge = (base: TunnelTile[], offset: number) =>
      base.map((tile, i) => {
        const override = remote[offset + i];
        if (!override || !override.src) return tile;
        return { ...tile, src: override.src, alt: override.alt || tile.alt, label: override.label || tile.label };
      });
    return {
      ceilingTiles: merge(baseCeilingTiles, 0),
      floorTiles: merge(baseFloorTiles, 4),
      leftTiles: merge(baseLeftTiles, 8),
      rightTiles: merge(baseRightTiles, 12),
    };
  }, [siteConfig.tunnelTiles]);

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

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    setPointer({ x: Math.max(-1, Math.min(1, nx)), y: Math.max(-1, Math.min(1, ny)) });
  };

  const scrollToCatalogue = () => {
    const el = document.getElementById('products-catalogue');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Camera flies smoothly deeper into the 3D perspective corridor on scroll
  const cameraZ = reducedMotion ? 0 : progress * 1240;
  const perspOriginX = reducedMotion ? 50 : 50 + pointer.x * 4.5;
  const perspOriginY = reducedMotion ? 50 : 50 + pointer.y * 4.5;

  // Centered hero copy subtly steps forward and softens right before entering Section 2
  const contentScale = reducedMotion ? 1 : 1 + progress * 0.08;
  const contentOpacity = reducedMotion ? 1 : Math.max(0.12, 1 - Math.max(0, progress - 0.55) / 0.48);

  // Subtle architectural grid pattern strictly honoring Light/Dark monochrome borders
  const gridHorizStyle: CSSProperties = {
    backgroundImage:
      'linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)',
    backgroundSize: `${WALL_W / 5}px ${WALL_D / 7}px`,
  };

  const gridSideStyle: CSSProperties = {
    backgroundImage:
      'linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)',
    backgroundSize: `${WALL_D / 7}px ${WALL_H / 3}px`,
  };

  /* Accessible static fallback when user prefers reduced motion */
  if (reducedMotion) {
    return (
      <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden border-b border-border-subtle bg-bg-primary py-20">
        <div aria-hidden="true" className="orionix-grid-backdrop opacity-70" />
        <div className="container-studio relative z-10 mx-auto max-w-3xl text-center">
          <p className="eyebrow-label">{productsCopy.heroEyebrow}</p>
          <h1 className="display-mega mt-4 text-text-primary">
            {productsCopy.heroHeading}
            <span className="text-[#FF5500]">.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-text-secondary md:text-lg">
            {productsCopy.heroSubtitle}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button type="button" onClick={scrollToCatalogue} className="btn-primary px-6">
              {productsCopy.heroPrimaryCta}
              <ArrowDown className="h-4 w-4" />
            </button>
            <Link to="/contact" className="btn-outline px-6">
              {productsCopy.heroSecondaryCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={trackRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      aria-label="Curve Studio Products 3D showcase"
      className="relative isolate h-[175vh] min-h-[1250px] bg-bg-primary md:h-[195vh] md:min-h-[1450px]"
    >
      {/* Sticky full-viewport 3D perspective camera */}
      <div
        className="sticky top-16 flex h-[calc(100svh-4rem)] w-full items-center justify-center overflow-hidden border-b border-border-subtle bg-bg-primary"
        style={{
          perspective: '680px',
          perspectiveOrigin: `${perspOriginX.toFixed(2)}% ${perspOriginY.toFixed(2)}%`,
        }}
      >
        {/* 3D World Container — translates forward (+Z) as user scrolls deeper into Section 2 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translate3d(0, 0, ${cameraZ.toFixed(1)}px)`,
            willChange: 'transform',
          }}
        >
          {/* 1. CEILING WALL */}
          <div
            className="absolute grid grid-cols-5 grid-rows-7 border-b border-border-subtle"
            style={{
              ...gridHorizStyle,
              width: `${WALL_W}px`,
              height: `${WALL_D}px`,
              transformOrigin: 'center top',
              transform: `translate3d(${-WALL_W / 2}px, ${-WALL_H / 2}px, 400px) rotateX(-90deg)`,
            }}
          >
            {ceilingTiles.map((tile) => (
              <WallTile key={`ceil-${tile.col}-${tile.row}`} tile={tile} rotateInner={180} />
            ))}
          </div>

          {/* 2. FLOOR WALL */}
          <div
            className="absolute grid grid-cols-5 grid-rows-7 border-t border-border-subtle"
            style={{
              ...gridHorizStyle,
              width: `${WALL_W}px`,
              height: `${WALL_D}px`,
              transformOrigin: 'center bottom',
              transform: `translate3d(${-WALL_W / 2}px, ${WALL_H / 2 - WALL_D}px, 400px) rotateX(90deg)`,
            }}
          >
            {floorTiles.map((tile) => (
              <WallTile key={`floor-${tile.col}-${tile.row}`} tile={tile} />
            ))}
          </div>

          {/* 3. LEFT WALL */}
          <div
            className="absolute grid grid-cols-7 grid-rows-3 border-r border-border-subtle"
            style={{
              ...gridSideStyle,
              width: `${WALL_D}px`,
              height: `${WALL_H}px`,
              transformOrigin: 'left center',
              transform: `translate3d(${-WALL_W / 2}px, ${-WALL_H / 2}px, 400px) rotateY(90deg)`,
            }}
          >
            {leftTiles.map((tile) => (
              <WallTile key={`left-${tile.col}-${tile.row}`} tile={tile} />
            ))}
          </div>

          {/* 4. RIGHT WALL */}
          <div
            className="absolute grid grid-cols-7 grid-rows-3 border-l border-border-subtle"
            style={{
              ...gridSideStyle,
              width: `${WALL_D}px`,
              height: `${WALL_H}px`,
              transformOrigin: 'right center',
              transform: `translate3d(${WALL_W / 2 - WALL_D}px, ${-WALL_H / 2}px, 400px) rotateY(-90deg)`,
            }}
          >
            {rightTiles.map((tile) => (
              <WallTile key={`right-${tile.col}-${tile.row}`} tile={tile} />
            ))}
          </div>
        </div>

        {/* Central atmospheric fog mask matching Light/Dark background so vanishing point dissolves softly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 46% 42% at 50% 50%, var(--bg-primary) 0%, var(--bg-primary) 34%, transparent 100%)',
          }}
        />

        {/* Subtle Signal Orange center vignette aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage:
              'radial-gradient(36% 36% at 50% 50%, rgba(255, 85, 0, 0.08) 0%, transparent 72%)',
          }}
        />

        {/* Centered Hero Content Floating Inside the 3D Tunnel */}
        <div
          className="container-studio relative z-20 mx-auto max-w-3xl text-center"
          style={{
            transform: `scale(${contentScale.toFixed(3)})`,
            opacity: Number(contentOpacity.toFixed(3)),
            willChange: 'transform, opacity',
          }}
        >
          <p className="hero-enter eyebrow-label">{productsCopy.heroEyebrow}</p>
          <h1
            className="hero-enter display-mega mt-4 text-text-primary"
            style={{ animationDelay: '60ms' }}
          >
            {productsCopy.heroHeading}
            <span className="text-[#FF5500]">.</span>
          </h1>
          <p
            className="hero-enter mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-text-secondary sm:text-base md:text-lg"
            style={{ animationDelay: '140ms' }}
          >
            {productsCopy.heroSubtitle}
          </p>

          <div
            className="hero-enter mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={{ animationDelay: '220ms' }}
          >
            <button
              type="button"
              onClick={scrollToCatalogue}
              className="btn-primary min-h-[46px] w-full px-6 sm:w-auto"
            >
              {productsCopy.heroPrimaryCta}
              <ArrowDown className="h-4 w-4" />
            </button>
            <Link to="/contact" className="btn-outline min-h-[46px] w-full px-6 sm:w-auto">
              {productsCopy.heroSecondaryCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Bottom quiet scroll progress hairline */}
        <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2">
          <div className="relative h-[2px] w-28 overflow-hidden bg-border-subtle">
            <div
              className="absolute inset-y-0 left-0 w-full origin-left bg-[#FF5500]"
              style={{ transform: `scaleX(${Math.max(0.08, progress).toFixed(3)})` }}
            />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">
            {productsCopy.heroScrollHint}
          </span>
        </div>
      </div>
    </section>
  );
}
