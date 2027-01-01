import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SafeImage } from './SafeImage.tsx';
import { Link } from '../lib/router.tsx';

interface BrandVideoItem {
  id: string;
  title: string;
  client: string;
  format: string;
  duration: string;
  year: string;
  image: string;
  alt: string;
  summary: string;
  deliverables: string[];
}

const BRAND_VIDEOS: BrandVideoItem[] = [
  {
    id: 'vid-verve-coffee',
    title: 'Morning Pour Launch Film',
    client: 'Verve Coffee',
    format: '9:16 Social Reel',
    duration: '0:24',
    year: '2026',
    image: '/src/assets/images/reel_studio_coffee_1798716504863.jpg',
    alt: 'Artisan pour-over coffee swirling into a matte black ceramic cup in morning light',
    summary:
      'Slow-motion tabletop cinematography capturing steam, texture, and morning warmth for Verve Coffee’s seasonal roast rollout across Instagram Reels and YouTube Shorts.',
    deliverables: ['Creative Direction', 'Tabletop Shoot', 'Color Grade', 'Sound Design'],
  },
  {
    id: 'vid-monolith-coat',
    title: 'City Crosswalk Campaign',
    client: 'Monolith Fashion',
    format: '9:16 Campaign Reel',
    duration: '0:30',
    year: '2026',
    image: '/src/assets/images/reel_street_fashion_1798716504196.jpg',
    alt: 'Model in black tailored coat walking across urban concrete crosswalk in crisp daylight',
    summary:
      'High-contrast street motion film highlighting tailored outerwear silhouette in real city pacing, edited to rhythm for paid social and flagship store screens.',
    deliverables: ['Shot List & Direction', 'Street Cinematography', 'Rhythm Edit', 'Cutdowns'],
  },
  {
    id: 'vid-cove-stay',
    title: 'Golden Hour Coastal Story',
    client: 'Cove Stay',
    format: '9:16 Brand Film',
    duration: '0:38',
    year: '2026',
    image: '/src/assets/images/reel_coastal_lifestyle_1798716504573.jpg',
    alt: 'Traveler standing on golden-hour sandstone cliff overlooking calm turquoise ocean',
    summary:
      'Atmospheric travel brand film shot across coastal overlooks at sunset to evoke calm escape and boost direct booking enquiries.',
    deliverables: ['Storyboarding', 'Location Shoot', 'Cinema Grade', 'Vertical Mastering'],
  },
  {
    id: 'vid-luna-serum',
    title: 'Botanical Ritual Close-Up',
    client: 'Luna Skincare',
    format: '9:16 Product Reel',
    duration: '0:22',
    year: '2026',
    image: '/src/assets/images/reel_skincare_ritual_1798716504103.jpg',
    alt: 'Hands holding frosted glass Luna botanical serum dropper bottle on travertine stone',
    summary:
      'Macro product storytelling focused on glass texture, golden serum viscosity, and calm natural lighting tailored for DTC product pages and launch ads.',
    deliverables: ['Macro Lighting', 'Hand Modeling Direction', 'Motion Polish', 'Ad Variants'],
  },
  {
    id: 'vid-botanica-pour',
    title: 'Sparkling Citrus Splash',
    client: 'Botanica Flora',
    format: '9:16 Launch Ad',
    duration: '0:18',
    year: '2026',
    image: '/src/assets/images/reel_citrus_pour_1798716505014.jpg',
    alt: 'High-speed pour of golden sparkling citrus drink splashing into crystal glass',
    summary:
      'Crisp high-speed beverage pour sequence capturing effervescence and sunlit citrus tones designed to stop the scroll within the first two seconds.',
    deliverables: ['High-Speed Capture', 'Styling & Props', 'Dynamic Edit', 'Audio Mix'],
  },
  {
    id: 'vid-drift-tunnel',
    title: 'Night Tunnel Teaser',
    client: 'Drift Mobility',
    format: '9:16 Teaser Film',
    duration: '0:28',
    year: '2026',
    image: '/src/assets/images/reel_tech_motion_1798716504758.jpg',
    alt: 'Matte black motorcycle silhouette cruising through misty concrete architectural tunnel',
    summary:
      'Moody reveal teaser pairing architectural concrete mist with sculpted headlight flare to build launch anticipation across social and keynote screens.',
    deliverables: ['Concept Script', 'Tracking Camera Work', 'VFX Cleanup', 'Teaser Cut'],
  },
  {
    id: 'vid-aether-audio',
    title: 'Acoustic Craft Film',
    client: 'Aether Audio',
    format: '9:16 Hardware Reel',
    duration: '0:26',
    year: '2026',
    image: '/src/assets/images/work_brand_audio_1798714177925.jpg',
    alt: 'Matte black studio headphones and brushed aluminum speaker on concrete plinth',
    summary:
      'Minimalist studio hardware reveal focusing on anodized aluminum seams, tactile switches, and spatial sound cues for product launch week.',
    deliverables: ['Studio Lighting', 'Product Motion', 'Sound Mix', 'Launch Cutdowns'],
  },
  {
    id: 'vid-monolith-ooh',
    title: 'Billboard Rollout Cut',
    client: 'Monolith Fashion',
    format: '9:16 Editorial Loop',
    duration: '0:20',
    year: '2026',
    image: '/src/assets/images/work_brand_fashion_1798714177173.jpg',
    alt: 'Monochrome fashion outdoor billboard standing on city street',
    summary:
      'Dynamic behind-the-scenes and outdoor activation loop celebrating Monolith Fashion’s city-wide monochrome campaign rollout.',
    deliverables: ['Field Capture', 'Editorial Edit', 'Motion Titles', 'Social Formats'],
  },
];

interface OrbitMetrics {
  cardWidth: number;
  rx: number;
  ry: number;
  stageHeight: number;
}

function getOrbitMetrics(viewportWidth: number): OrbitMetrics {
  if (viewportWidth < 640) {
    return { cardWidth: 162, rx: 124, ry: 108, stageHeight: 372 };
  }
  if (viewportWidth < 1024) {
    return { cardWidth: 212, rx: 224, ry: 142, stageHeight: 440 };
  }
  return { cardWidth: 256, rx: 326, ry: 172, stageHeight: 492 };
}

function cyclicDelta(index: number, current: number, count: number): number {
  const raw = ((index - current) % count + count) % count;
  return raw > count / 2 ? raw - count : raw;
}

export function WorkVideosShowcase() {
  const floatIndexRef = useRef(0);
  const velocityRef = useRef(0);
  const targetIndexRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const isHoveringRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const lastDragXRef = useRef(0);
  const lastDragTimeRef = useRef(0);
  const dragMovedRef = useRef(false);
  const suppressClickRef = useRef(false);

  const [renderIndex, setRenderIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [metrics, setMetrics] = useState<OrbitMetrics>(() =>
    getOrbitMetrics(typeof window !== 'undefined' ? window.innerWidth : 1280),
  );

  const count = BRAND_VIDEOS.length;
  const activeIdx = ((Math.round(renderIndex) % count) + count) % count;
  const activeVideo = BRAND_VIDEOS[activeIdx];
  const selectedVideo = selectedIdx !== null ? BRAND_VIDEOS[selectedIdx] : null;
  const isModalOpen = selectedIdx !== null;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    const syncViewport = () => setMetrics(getOrbitMetrics(window.innerWidth));
    syncMotion();
    syncViewport();
    mq.addEventListener('change', syncMotion);
    window.addEventListener('resize', syncViewport, { passive: true });
    return () => {
      mq.removeEventListener('change', syncMotion);
      window.removeEventListener('resize', syncViewport);
    };
  }, []);

  // Continuous smooth auto-spin loop with drag inertia and shortest-path easing
  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion || isModalOpen) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (!isDraggingRef.current) {
        if (targetIndexRef.current !== null) {
          const diff = targetIndexRef.current - floatIndexRef.current;
          if (Math.abs(diff) < 0.004) {
            floatIndexRef.current = targetIndexRef.current;
            targetIndexRef.current = null;
          } else {
            floatIndexRef.current += diff * Math.min(1, dt * 6.5);
          }
          setRenderIndex(floatIndexRef.current);
        } else if (Math.abs(velocityRef.current) > 0.01) {
          floatIndexRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.exp(-4.0 * dt);
          if (Math.abs(velocityRef.current) <= 0.01) velocityRef.current = 0;
          setRenderIndex(floatIndexRef.current);
        } else if (!isHoveringRef.current && now >= cooldownUntilRef.current) {
          // Gentle continuous loop spin (~3.6s per video)
          floatIndexRef.current += 0.28 * dt;
          setRenderIndex(floatIndexRef.current);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, isModalOpen]);

  const spinToRelative = useCallback(
    (delta: number) => {
      velocityRef.current = 0;
      const next = Math.round(floatIndexRef.current) + delta;
      cooldownUntilRef.current = performance.now() + 2600;
      if (reducedMotion) {
        floatIndexRef.current = next;
        setRenderIndex(next);
      } else {
        targetIndexRef.current = next;
      }
    },
    [reducedMotion],
  );

  const spinToVideo = useCallback(
    (index: number) => {
      const delta = cyclicDelta(index, floatIndexRef.current, count);
      spinToRelative(Math.round(delta));
    },
    [count, spinToRelative],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    targetIndexRef.current = null;
    velocityRef.current = 0;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartXRef.current = event.clientX;
    dragStartYRef.current = event.clientY;
    lastDragXRef.current = event.clientX;
    lastDragTimeRef.current = performance.now();
    dragMovedRef.current = false;
    suppressClickRef.current = false;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const now = performance.now();
    const dxTotal = event.clientX - dragStartXRef.current;
    const dyTotal = event.clientY - dragStartYRef.current;

    if (!dragMovedRef.current && Math.hypot(dxTotal, dyTotal) > 8) {
      dragMovedRef.current = true;
      suppressClickRef.current = true;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    const dxStep = event.clientX - lastDragXRef.current;
    const dt = Math.max(0.004, (now - lastDragTimeRef.current) / 1000);
    const dragScale = metrics.cardWidth * 1.15;
    const dIndex = -dxStep / dragScale;

    floatIndexRef.current += dIndex;
    const instVel = dIndex / dt;
    velocityRef.current = velocityRef.current * 0.45 + Math.max(-7, Math.min(7, instVel)) * 0.55;

    lastDragXRef.current = event.clientX;
    lastDragTimeRef.current = now;
    setRenderIndex(floatIndexRef.current);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    cooldownUntilRef.current = performance.now() + 2200;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    // Reset click suppression on next tick so click handler sees it cleanly
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);
  };

  const stepModal = useCallback(
    (delta: -1 | 1) => {
      setSelectedIdx((prev) => {
        if (prev === null) return null;
        return (prev + delta + count) % count;
      });
      setIsPlaying(true);
    },
    [count],
  );

  useEffect(() => {
    if (selectedIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedIdx(null);
      if (event.key === 'ArrowRight') stepModal(1);
      if (event.key === 'ArrowLeft') stepModal(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIdx, stepModal]);

  return (
    <section
      aria-label="Brand videos showcase"
      className="relative overflow-hidden border-t border-border-subtle bg-bg-primary py-16 md:py-24"
    >
      <div className="flex flex-col justify-between gap-6">
        {/* Clean Centered Header */}
        <div className="container-studio relative z-20 text-center">
          <p className="eyebrow-label">Video Production</p>
          <h2 className="mx-auto mt-2 max-w-3xl font-display text-[clamp(1.85rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-text-primary">
            We create stunning videos for your brand
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-text-secondary md:text-[15px]">
            Drag left or right to spin through our campaign films and reels, then tap the front
            video to view full details.
          </p>
        </div>

        {/* Continuous Auto-Spinning 3D Orbital Stage with Cursor Drag */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Draggable 3D video showcase"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onPointerLeave={finishDrag}
          className={`relative isolate z-0 mx-auto flex w-full max-w-[1280px] select-none items-center justify-center overflow-hidden touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ height: `${metrics.stageHeight}px` }}
        >
          {/* Ambient radial grounding shadow below the orbit */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,85,0,0.10)_0%,transparent_68%)] dark:bg-[radial-gradient(circle,rgba(255,85,0,0.16)_0%,transparent_68%)]"
          />

          {BRAND_VIDEOS.map((video, idx) => {
            const delta = cyclicDelta(idx, renderIndex, count);
            const angle = (delta / count) * Math.PI * 2;
            const cosT = Math.cos(angle);
            const sinT = Math.sin(angle);

            // Diagonal orbital ring: exits up-left behind, circles top back, returns lower-right front
            const x = sinT * metrics.rx - 0.08 * cosT * metrics.rx;
            const y = cosT * 0.56 * metrics.ry + sinT * 0.34 * metrics.ry - 0.22 * metrics.ry;

            // Depth factor: 1.0 = front foreground, 0.0 = farthest back
            const depth = (cosT + 1) / 2;
            const isFront = Math.abs(delta) < 0.42;

            const scale = 0.48 + Math.pow(depth, 1.35) * 0.56;
            const blurPx = Math.max(0, (0.86 - depth) * 7.5);
            const opacity = 0.5 + Math.pow(depth, 0.72) * 0.5;
            const zIndex = Math.round(depth * 100);

            return (
              <button
                key={video.id}
                type="button"
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                onPointerEnter={() => {
                  isHoveringRef.current = true;
                }}
                onPointerLeave={() => {
                  isHoveringRef.current = false;
                }}
                onClick={() => {
                  if (suppressClickRef.current) return;
                  if (isFront) {
                    setSelectedIdx(idx);
                    setIsPlaying(true);
                  } else {
                    spinToVideo(idx);
                  }
                }}
                aria-label={
                  isFront
                    ? `Play preview details for ${video.title} — ${video.client}`
                    : `Spin to video ${video.title} — ${video.client}`
                }
                style={{
                  width: `${metrics.cardWidth}px`,
                  transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
                  opacity: Number(opacity.toFixed(3)),
                  filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                  zIndex,
                  willChange: 'transform, opacity, filter',
                }}
                className={`group absolute aspect-[3/4] overflow-hidden rounded-[26px] border bg-surface-primary text-left shadow-[0_26px_64px_-22px_rgba(0,0,0,0.42)] transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] ${
                  isDragging ? 'cursor-grabbing' : 'cursor-pointer'
                } ${
                  isFront
                    ? 'border-[#FF5500]/75 shadow-[0_32px_72px_-20px_rgba(0,0,0,0.5)] hover:border-[#FF5500]'
                    : 'border-border-subtle/70 hover:border-[#FF5500]/70'
                }`}
              >
                <SafeImage
                  src={video.image}
                  alt={video.alt}
                  fallbackLabel={video.client}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />

                {/* Soft scrim on front card for crisp legibility */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000]/70 via-transparent to-[#000000]/10 transition-opacity duration-300 ${
                    isFront ? 'opacity-100' : 'opacity-30'
                  }`}
                />

                {/* Translucent centered Play button matching video reference */}
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 top-1/2 inline-flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFFFFF]/88 text-[#000000] shadow-xl backdrop-blur-sm transition-all duration-200 ${
                    isFront
                      ? 'scale-100 opacity-100 group-hover:scale-110 group-hover:bg-[#FF5500]'
                      : 'scale-75 opacity-0'
                  }`}
                >
                  <Play className="h-6 w-6 translate-x-[1.5px]" fill="currentColor" />
                </span>

                {/* Subtle bottom label on the active foreground card */}
                <div
                  className={`absolute inset-x-0 bottom-0 p-4 text-[#FFFFFF] transition-opacity duration-300 ${
                    isFront ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#FF5500] tabular-nums">
                    {video.duration} · {video.client}
                  </p>
                  <p className="mt-0.5 truncate font-display text-sm font-semibold leading-snug">
                    {video.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Active Caption + Clean Controls */}
        <div className="container-studio relative z-20 flex flex-col items-center gap-3.5 sm:flex-row sm:justify-between">
          <div className="min-w-0 text-center sm:text-left">
            <p className="truncate font-display text-base font-semibold text-text-primary">
              {activeVideo.title}
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              {activeVideo.client}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              {activeVideo.format}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">{activeVideo.duration}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => spinToRelative(-1)}
                aria-label="Previous video"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-default bg-surface-primary text-text-primary transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <span className="min-w-[54px] text-center font-mono text-xs text-text-muted tabular-nums">
                {String(activeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>

              <button
                type="button"
                onClick={() => spinToRelative(1)}
                aria-label="Next video"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-default bg-surface-primary text-text-primary transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedIdx(activeIdx);
                setIsPlaying(true);
              }}
              className="btn-secondary min-h-[42px] whitespace-nowrap shrink-0 px-4 text-xs"
            >
              <Play className="h-3.5 w-3.5" fill="currentColor" />
              View details
            </button>

            <Link to="/contact" className="btn-primary min-h-[42px] whitespace-nowrap shrink-0 px-5 text-xs">
              Start a video
            </Link>
          </div>
        </div>
      </div>

      {/* Tap-to-view Video Details Modal */}
      {selectedVideo &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedVideo.title} video details`}
            className="modal-backdrop fixed inset-0 z-[999] flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedIdx(null);
            }}
          >
          <div className="modal-panel relative w-full max-w-3xl overflow-hidden">
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              aria-label="Close video details"
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#000000]/80 text-[#FFFFFF] transition-colors hover:bg-[#FF5500] hover:text-[#000000]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Vertical 9:16-style animated reel preview */}
              <div className="relative aspect-[3/4] max-h-[60vh] w-full overflow-hidden bg-[#000000] md:col-span-5 md:max-h-none">
                <SafeImage
                  src={selectedVideo.image}
                  alt={selectedVideo.alt}
                  fallbackLabel={selectedVideo.client}
                  className={`h-full w-full object-cover ${isPlaying ? 'curve-reel-playing' : ''}`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000]/75 via-transparent to-[#000000]/20"
                />

                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  aria-label={isPlaying ? 'Pause preview motion' : 'Play preview motion'}
                  className="absolute bottom-4 left-4 inline-flex h-10 items-center gap-2 rounded-full bg-[#FFFFFF] px-4 font-display text-xs font-semibold text-[#000000] shadow-lg transition-colors hover:bg-[#FF5500]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" fill="currentColor" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" fill="currentColor" /> Play
                    </>
                  )}
                </button>

                <span className="absolute bottom-4 right-4 rounded-md bg-[#000000]/75 px-2 py-1 font-mono text-[11px] font-medium text-[#FFFFFF] tabular-nums">
                  {selectedVideo.duration}
                </span>
              </div>

              {/* Video Project Details */}
              <div className="flex flex-col justify-between p-6 md:col-span-7 md:p-8">
                <div>
                  <p className="text-xs font-medium text-[#FF5500]">
                    {selectedVideo.format}
                    <span className="mx-1.5 text-text-muted" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-text-muted tabular-nums">{selectedVideo.year}</span>
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    {selectedVideo.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-text-secondary">
                    {selectedVideo.client}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-text-secondary">
                    {selectedVideo.summary}
                  </p>

                  <div className="mt-6 border-t border-border-subtle pt-4">
                    <p className="text-xs text-text-muted">Production scope</p>
                    <p className="mt-1.5 text-sm font-medium text-text-primary">
                      {selectedVideo.deliverables.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <Link
                    to="/contact"
                    onClick={() => setSelectedIdx(null)}
                    className="btn-primary w-full min-h-[46px]"
                  >
                    Request a video like this
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => stepModal(-1)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border-default px-3 text-xs font-medium text-text-primary transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Previous
                    </button>
                    <span className="font-mono text-xs text-text-muted tabular-nums">
                      {String((selectedIdx ?? 0) + 1).padStart(2, '0')} /{' '}
                      {String(count).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepModal(1)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border-default px-3 text-xs font-medium text-text-primary transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
                    >
                      Next
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
