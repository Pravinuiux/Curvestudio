import {
  ArrowLeft,
  ArrowRight,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SafeImage } from '../components/SafeImage.tsx';
import { Seo } from '../components/Seo.tsx';
import { WorkBrandsMagazine } from '../components/WorkBrandsMagazine.tsx';
import { WorkClientsMarquee } from '../components/WorkClientsMarquee.tsx';
import { WorkHeroFan } from '../components/WorkHeroFan.tsx';
import { WorkReviewsEnvelope } from '../components/WorkReviewsEnvelope.tsx';
import { WorkVideosShowcase } from '../components/WorkVideosShowcase.tsx';
import { Link } from '../lib/router.tsx';

interface WorkShowcaseItem {
  id: string;
  brand: string;
  discipline: string;
  year: string;
  image: string;
  alt: string;
  summary: string;
  deliverables: string[];
  staggerClass: string;
}

const SHOWCASE_ITEMS: WorkShowcaseItem[] = [
  {
    id: 'botanica-flora',
    brand: 'Botanica Flora',
    discipline: 'Packaging & Campaign',
    year: '2026',
    image: '/src/assets/images/work_brand_beverage_1798714177093.jpg',
    alt: 'Botanica Flora botanical sparkling drink packaging and tabletop campaign',
    summary:
      'Complete can packaging system, sunlit launch photography direction, and retail identity for a botanical sparkling beverage brand.',
    deliverables: ['Packaging Design', 'Art Direction', 'Launch Visuals'],
    staggerClass: 'md:translate-y-2',
  },
  {
    id: 'aura-skincare',
    brand: 'Aura Skincare',
    discipline: 'Brand Identity & Print',
    year: '2026',
    image: '/src/assets/images/work_brand_skincare_1798714177268.jpg',
    alt: 'Aura Skincare minimalist carton packaging and frosted glass serum bottles',
    summary:
      'Refined typographic packaging architecture across cartons and frosted glass vessels designed for serene shelf presence.',
    deliverables: ['Brand Identity', 'Bottle & Carton System', 'Studio Photography'],
    staggerClass: 'md:translate-y-7',
  },
  {
    id: 'monolith-fashion',
    brand: 'Monolith Fashion',
    discipline: 'Editorial & OOH Campaign',
    year: '2026',
    image: '/src/assets/images/work_brand_fashion_1798714177173.jpg',
    alt: 'Monolith Fashion outdoor street billboard featuring monochrome editorial tailoring',
    summary:
      'City-wide outdoor poster direction and editorial lookbook visuals bringing sharp monochrome tailoring into public spaces.',
    deliverables: ['Campaign Direction', 'Print Posters', 'Social Rollout'],
    staggerClass: 'md:-translate-y-1',
  },
  {
    id: 'aether-audio',
    brand: 'Aether Audio',
    discipline: 'Product & Web Experience',
    year: '2026',
    image: '/src/assets/images/work_brand_audio_1798714177925.jpg',
    alt: 'Aether matte black studio headphones and brushed aluminum speaker on concrete plinth',
    summary:
      'Dramatic monochrome hardware showcase and responsive launch site highlighting acoustic craft and tactile aluminum finishes.',
    deliverables: ['Product Direction', 'Visual System', 'Web Showcase'],
    staggerClass: 'md:translate-y-5',
  },
  {
    id: 'curve-web-archive',
    brand: 'Editorial Web System',
    discipline: 'Website Design',
    year: '2026',
    image: '/src/assets/images/work_web_showcase_1798714178174.jpg',
    alt: 'Overhead desk view of laptop displaying bold black, white, and orange editorial web layout',
    summary:
      'Modular portfolio and editorial publishing interface built with crisp contrast, expressive display type, and fast navigation.',
    deliverables: ['UX Structure', 'Design System', 'Responsive Build'],
    staggerClass: 'md:translate-y-1',
  },
  {
    id: 'curve-editions',
    brand: 'Curve Editions',
    discipline: 'Book & Print Design',
    year: '2026',
    image: '/src/assets/images/showcase_books_pub_1797946609000.jpg',
    alt: 'Curated print publications and minimalist studio book editions',
    summary:
      'Editorial layout grids, cover typography, and print-ready production across Curve Studio books and digital guides.',
    deliverables: ['Cover Design', 'Editorial Grid', 'Print Production'],
    staggerClass: 'md:translate-y-6',
  },
  {
    id: 'verve-coffee',
    brand: 'Verve Coffee',
    discipline: 'Campaign & Motion',
    year: '2026',
    image: '/src/assets/images/reel_studio_coffee_1798716504863.jpg',
    alt: 'Artisan pour-over coffee swirling into a matte black ceramic cup in morning light',
    summary:
      'Warm studio tabletop photography and short-form launch visuals introducing a seasonal single-origin roast.',
    deliverables: ['Art Direction', 'Tabletop Photography', 'Launch Film'],
    staggerClass: 'md:translate-y-2',
  },
];

export function WorkPage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activeItem = activeIndex !== null ? SHOWCASE_ITEMS[activeIndex] : null;

  const openProjectById = useCallback((id: string) => {
    const idx = SHOWCASE_ITEMS.findIndex((item) => item.id === id);
    if (idx !== -1) setActiveIndex(idx);
  }, []);

  const stepLightbox = useCallback((delta: -1 | 1) => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return (prev + delta + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length;
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveIndex(null);
      if (event.key === 'ArrowRight') stepLightbox(1);
      if (event.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, stepLightbox]);

  return (
    <div className="bg-bg-primary text-text-primary">
      <Seo
        title="Our Work — Curve Studio"
        description="Selected brand identities, packaging campaigns, editorial visuals, and digital websites crafted by Curve Studio."
        path="/work"
      />

      {/* ================================================================= */}
      {/* SECTION 1: CHOREOGRAPHED FANNED SHOWCASE DECK HERO                */}
      {/* ================================================================= */}
      <WorkHeroFan onSelectProject={openProjectById} />

      {/* ================================================================= */}
      {/* SECTION 2: BRANDS WE WORK WITH — SCROLL-DRIVEN 3D MAGAZINE FLIP   */}
      {/* ================================================================= */}
      <WorkBrandsMagazine items={SHOWCASE_ITEMS} onSelectProject={openProjectById} />

      {/* ================================================================= */}
      {/* SECTION 3: STUNNING BRAND VIDEOS — SCROLL-LINKED REEL SHOWCASE    */}
      {/* ================================================================= */}
      <WorkVideosShowcase />

      {/* ================================================================= */}
      {/* SECTION 4: CLIENT REVIEWS — SCROLL-LINKED MAIL COVER ENVELOPE     */}
      {/* ================================================================= */}
      <WorkReviewsEnvelope />

      {/* ================================================================= */}
      {/* SECTION 5: OUR 20+ CLIENTS — SINGLE-LINE AUTO-SCROLL LOOP         */}
      {/* ================================================================= */}
      <WorkClientsMarquee />

      {/* ================================================================= */}
      {/* CLOSING CTA PANEL                                                 */}
      {/* ================================================================= */}
      <section className="pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="container-studio">
          <div className="orionix-cta-panel px-6 py-14 text-center sm:px-12 md:py-20">
            <h2 className="mx-auto max-w-2xl font-display text-[clamp(1.9rem,3.8vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#FFFFFF]">
              Ready to build something that stands out?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#FFFFFF]/72 md:text-[15px]">
              Tell us about your brand, product, or upcoming launch. We&apos;ll help shape it from
              concept to ship.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/contact" className="btn-primary min-h-[46px] px-7">
                Start a project
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/services" className="btn-outline-light min-h-[46px] px-6">
                View all services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FULLSCREEN SHOWCASE LIGHTBOX MODAL                                */}
      {/* ================================================================= */}
      {activeItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeItem.brand} project showcase`}
            className="modal-backdrop fixed inset-0 z-[999] flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveIndex(null);
            }}
          >
          <div className="modal-panel relative w-full max-w-4xl overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close project preview"
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#000000]/80 text-[#FFFFFF] transition-colors hover:bg-[#FF5500] hover:text-[#000000]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="relative aspect-[4/3] bg-bg-secondary md:col-span-7 md:aspect-auto">
                <SafeImage
                  src={activeItem.image}
                  alt={activeItem.alt}
                  fallbackLabel={activeItem.brand}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col justify-between p-6 md:col-span-5 md:p-8">
                <div>
                  <p className="text-xs font-medium text-[#FF5500]">
                    {activeItem.discipline}
                    <span className="mx-1.5 text-text-muted" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-text-muted tabular-nums">{activeItem.year}</span>
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    {activeItem.brand}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                    {activeItem.summary}
                  </p>

                  <div className="mt-6 border-t border-border-subtle pt-4">
                    <p className="text-xs text-text-muted">Scope</p>
                    <p className="mt-1.5 text-sm font-medium text-text-primary">
                      {activeItem.deliverables.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <Link
                    to="/contact"
                    onClick={() => setActiveIndex(null)}
                    className="btn-primary w-full min-h-[46px]"
                  >
                    Start a similar project
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => stepLightbox(-1)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border-default px-3 text-xs font-medium text-text-primary transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Previous
                    </button>
                    <span className="font-mono text-xs text-text-muted tabular-nums">
                      {(activeIndex ?? 0) + 1} / {SHOWCASE_ITEMS.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepLightbox(1)}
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
    </div>
  );
}
