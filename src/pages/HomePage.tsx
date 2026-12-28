import { AlertCircle, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FaqAccordion } from '../components/FaqAccordion.tsx';
import { FeaturedProductsAccordion } from '../components/FeaturedProductsAccordion.tsx';
import { HeroDottedGlobe } from '../components/HeroDottedGlobe.tsx';
import { ProcessDialScroll } from '../components/ProcessDialScroll.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Seo } from '../components/Seo.tsx';
import { ServicesScrollStack } from '../components/ServicesScrollStack.tsx';
import { StudioEnginesSection } from '../components/StudioEnginesSection.tsx';
import { Link } from '../lib/router.tsx';
import { useScrollProgress } from '../lib/useScrollChoreography.ts';
import type { Product, ProductsApiResponse } from '../types/studio.ts';

export function HomePage() {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const aboutMediaRef = useRef<HTMLDivElement | null>(null);

  useScrollProgress(aboutMediaRef, 'through', 0.5);

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'sample_dev' | null>(null);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingProducts(true);
    setProductsError(null);

    fetch('/api/products?featured=true')
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Unable to load featured products.');
        }
        return (await res.json()) as ProductsApiResponse;
      })
      .then((data) => {
        if (!active) return;
        setFeaturedProducts(Array.isArray(data.products) ? data.products.slice(0, 3) : []);
        setDataSource(data.source || null);
      })
      .catch(() => {
        if (!active) return;
        setFeaturedProducts([]);
        setProductsError('Featured products could not be loaded right now.');
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <Seo
        title="Curve Studio — Ideas into products. Design into experiences."
        description="Curve Studio is a digital creative studio and digital products platform crafting brands, websites, mobile apps, books, and printables."
        path="/"
      />

      {/* 1. HERO — Left-Aligned Content & Right-Side Frameless 3D Dotted World Globe (bursts across full section) */}
      <section
        ref={heroSectionRef}
        className="orionix-hero-stage relative flex min-h-[calc(100svh-4rem)] cursor-grab items-center py-16 active:cursor-grabbing sm:py-20 lg:py-24"
        style={{ overflow: 'clip' }}
      >
        <div aria-hidden="true" className="orionix-glow-backdrop" />
        <div aria-hidden="true" className="orionix-grid-backdrop" />

        {/* Frameless full-section 3D globe canvas (no square box; bursts across the entire 1st section) */}
        <HeroDottedGlobe heroSectionRef={heroSectionRef} />

        <div className="container-studio relative z-10 pointer-events-none">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Side Content */}
            <div className="pointer-events-auto max-w-2xl text-left lg:col-span-6 xl:col-span-6">
              <p className="hero-enter eyebrow-label">
                Curve Studio · curvestudio.in
              </p>

              <h1 className="display-mega mt-5 text-text-primary">
                <span className="mask-line">
                  <span className="mask-line-inner" style={{ animationDelay: '80ms' }}>
                    Ideas into products.
                  </span>
                </span>
                <span className="mask-line">
                  <span
                    className="mask-line-inner text-[#FF5500]"
                    style={{ animationDelay: '180ms' }}
                  >
                    Design into experiences.
                  </span>
                </span>
              </h1>

              <p
                className="hero-enter mt-6 max-w-xl text-[15px] leading-relaxed text-text-secondary sm:text-base md:text-lg"
                style={{ animationDelay: '280ms' }}
              >
                A digital creative studio and products platform building brand identities,
                responsive websites, mobile apps, books, and ready-made digital tools.
              </p>

              <div
                className="hero-enter mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
                style={{ animationDelay: '360ms' }}
              >
                <Link to="/contact" className="btn-primary min-h-[46px] px-6 sm:w-auto">
                  Start a project
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/products" className="btn-outline min-h-[46px] px-6 sm:w-auto">
                  Explore products
                </Link>
              </div>

              <p
                className="hero-enter mt-8 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted"
                style={{ animationDelay: '440ms' }}
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#FF5500]" />
                <span>India · Move or drag cursor to rotate globe</span>
              </p>
            </div>

            {/* Right Side Breathing Spacer for the Frameless 3D Globe */}
            <div
              aria-hidden="true"
              className="h-[310px] w-full sm:h-[360px] lg:col-span-6 lg:h-[520px]"
            />
          </div>
        </div>
      </section>

      {/* 2. STUDIO OVERVIEW — Curved Sweeping Heading + Rising 2-Card Reveal */}
      <StudioEnginesSection />

      {/* 3. SERVICES — Centerpiece Orionix Sticky Stacking Scroll Animation */}
      <ServicesScrollStack />

      {/* 4. SELECTED WORK — Large-format 2-column Orionix portfolio grid */}
      <section className="section-band-tinted py-20 md:py-28">
        <div className="container-studio">
          <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow-label">Selected work</p>
              <h2 className="mt-3 section-heading text-text-primary">Featured products</h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                Websites, mobile apps, books, and printables crafted by Curve Studio.
              </p>
            </div>
            <Link to="/products" className="btn-outline w-full sm:w-fit">
              View all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          {dataSource === 'sample_dev' && (
            <div className="mt-6 rounded-xl border border-border-default bg-surface-primary px-4 py-3 text-xs text-text-secondary">
              Development preview: showing clearly labelled sample listings because Supabase
              is not configured in this environment.
            </div>
          )}

          {loadingProducts ? (
            <div className="mt-10 flex flex-col gap-4 lg:h-[380px] lg:flex-row lg:gap-5">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className={`surface-card animate-pulse bg-surface-hover ${
                    idx === 0 ? 'h-[340px] lg:h-full lg:flex-[2.25]' : 'h-[148px] lg:h-full lg:flex-1'
                  }`}
                />
              ))}
            </div>
          ) : productsError ? (
            <div role="alert" className="alert-error mt-10 p-6">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5500]" />
              <div>
                <p className="font-semibold text-text-primary">{productsError}</p>
                <p className="mt-1 text-text-secondary">
                  Please check back shortly or visit the Products page to retry.
                </p>
              </div>
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="surface-card mt-10 p-10 text-center">
              <p className="text-sm text-text-secondary">
                No featured products are currently published.
              </p>
            </div>
          ) : (
            <Reveal className="mt-10">
              <FeaturedProductsAccordion products={featuredProducts.slice(0, 3)} />
            </Reveal>
          )}
        </div>
      </section>

      {/* 5. PROCESS — Sticky Rotating Arc Dial Scroll Animation (Video Reference) */}
      <ProcessDialScroll />

      {/* 6. ABOUT SPOTLIGHT — 2-column parallax image + transparency statement */}
      <section className="section-band-tinted py-20 md:py-28">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            <div className="lg:col-span-6">
              <div
                ref={aboutMediaRef}
                className="overflow-hidden rounded-[20px] border border-border-default bg-surface-primary"
              >
                <SafeImage
                  src="/src/assets/images/mobile_app_hero_clean_1798305210847.jpg"
                  alt="Curve Studio mobile application interface showcase"
                  fallbackLabel="Curve Studio"
                  className="parallax-media-img aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <Reveal className="lg:col-span-6">
              <p className="eyebrow-label">About Curve Studio</p>
              <h2 className="mt-3 section-heading text-text-primary">
                Built by designers who{' '}
                <span className="text-[#FF5500]">ship.</span>
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-text-secondary md:text-base">
                Curve Studio pairs clear visual direction with dependable engineering—whether
                building a bespoke product for a client or releasing digital tools of our own.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-text-muted">
                Verified client and partner information is published only with explicit
                permission. We never display placeholder logos or fabricated reviews.
              </p>
              <div className="mt-8">
                <Link to="/about" className="btn-outline w-full sm:w-auto">
                  Read our story
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 7. FAQ — Centered minimal accordion */}
      <section className="py-20 md:py-28">
        <div className="container-studio">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow-label">FAQ</p>
            <h2 className="mt-3 section-heading text-text-primary">
              Frequently asked questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary md:text-[15px]">
              Straightforward answers on working together, product delivery, and project
              enquiries.
            </p>
          </Reveal>

          <Reveal delayMs={60} className="mx-auto mt-12 max-w-3xl">
            <FaqAccordion />
          </Reveal>
        </div>
      </section>

      {/* 8. FINAL CTA — Signature Black / White / Orange Spotlight Panel */}
      <section className="pb-20 pt-4 md:pb-28">
        <div className="container-studio">
          <Reveal>
            <div className="orionix-cta-panel px-6 py-16 text-center sm:px-12 md:py-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#FF5500]">
                Idea to reality
              </p>
              <h2 className="display-mega mx-auto mt-4 max-w-3xl text-[#FFFFFF]">
                Have an idea?{' '}
                <span className="block text-[#FF5500]">Let&apos;s build it.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                Tell us about your website, mobile app, brand identity, or publication—we&apos;ll
                help shape the clearest path forward.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link to="/contact" className="btn-primary w-full px-7 sm:w-auto">
                  Start a conversation
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/products" className="btn-outline-light w-full px-7 sm:w-auto">
                  Explore products
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
