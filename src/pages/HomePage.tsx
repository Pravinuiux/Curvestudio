import { AlertCircle, ArrowRight } from 'lucide-react';
import { useMemo, useRef } from 'react';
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
import { useSiteContent } from '../lib/SiteContentContext.tsx';
import { useScrollProgress } from '../lib/useScrollChoreography.ts';

export function HomePage() {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const aboutMediaRef = useRef<HTMLDivElement | null>(null);

  useScrollProgress(aboutMediaRef, 'through', 0.5);

  const { siteConfig, sitePages, products, productsLoading, productsFromDb } = useSiteContent();
  const home = sitePages.home;

  const featuredProducts = useMemo(() => {
    const picked = products.filter((p) => p.featured);
    return (picked.length > 0 ? picked : products).slice(0, 3);
  }, [products]);

  const loadingProducts = productsLoading;
  const productsError: string | null = null;
  const dataSource: 'supabase' | 'sample_dev' | null = productsFromDb ? null : 'sample_dev';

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
                {home.heroEyebrow}
              </p>

              <h1 className="display-mega mt-5 text-text-primary">
                <span className="mask-line">
                  <span className="mask-line-inner" style={{ animationDelay: '80ms' }}>
                    {home.heroTitleLine1}
                  </span>
                </span>
                <span className="mask-line">
                  <span
                    className="mask-line-inner text-[#FF5500]"
                    style={{ animationDelay: '180ms' }}
                  >
                    {home.heroTitleLine2}
                  </span>
                </span>
              </h1>

              <p
                className="hero-enter mt-6 max-w-xl text-[15px] leading-relaxed text-text-secondary sm:text-base md:text-lg"
                style={{ animationDelay: '280ms' }}
              >
                {home.heroSubtitle}
              </p>

              <div
                className="hero-enter mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
                style={{ animationDelay: '360ms' }}
              >
                <Link to="/contact" className="btn-primary min-h-[46px] px-6 sm:w-auto">
                  {home.heroPrimaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/products" className="btn-outline min-h-[46px] px-6 sm:w-auto">
                  {home.heroSecondaryCta}
                </Link>
              </div>

              <p
                className="hero-enter mt-8 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted"
                style={{ animationDelay: '440ms' }}
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#FF5500]" />
                <span>{home.heroHint}</span>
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
              <p className="eyebrow-label">{home.featuredEyebrow}</p>
              <h2 className="mt-3 section-heading text-text-primary">{home.featuredHeading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                {home.featuredSubtitle}
              </p>
            </div>
            <Link to="/products" className="btn-outline w-full sm:w-fit">
              {home.featuredCta}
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
                  src={siteConfig.images.homeAboutSpotlight}
                  alt="Curve Studio mobile application interface showcase"
                  fallbackLabel="Curve Studio"
                  className="parallax-media-img aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <Reveal className="lg:col-span-6">
              <p className="eyebrow-label">{home.aboutEyebrow}</p>
              <h2 className="mt-3 section-heading text-text-primary">
                {home.aboutHeadingPrefix}
                <span className="text-[#FF5500]">{home.aboutHeadingHighlight}</span>
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-text-secondary md:text-base">
                {home.aboutBody}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-text-muted">
                {home.aboutNote}
              </p>
              <div className="mt-8">
                <Link to="/about" className="btn-outline w-full sm:w-auto">
                  {home.aboutCta}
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
            <p className="eyebrow-label">{home.faqEyebrow}</p>
            <h2 className="mt-3 section-heading text-text-primary">
              {home.faqHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary md:text-[15px]">
              {home.faqSubtitle}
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
                {home.ctaEyebrow}
              </p>
              <h2 className="display-mega mx-auto mt-4 max-w-3xl text-[#FFFFFF]">
                {home.ctaTitleLine1}{' '}
                <span className="block text-[#FF5500]">{home.ctaTitleLine2}</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                {home.ctaSubtitle}
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link to="/contact" className="btn-primary w-full px-7 sm:w-auto">
                  {home.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/products" className="btn-outline-light w-full px-7 sm:w-auto">
                  {home.ctaSecondary}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
