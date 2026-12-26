import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DisciplineMarquee } from '../components/DisciplineMarquee.tsx';
import { FaqAccordion } from '../components/FaqAccordion.tsx';
import { HeroGlassCursor } from '../components/HeroGlassCursor.tsx';
import { ProcessTimeline } from '../components/ProcessTimeline.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { ScrollManifesto } from '../components/ScrollManifesto.tsx';
import { Seo } from '../components/Seo.tsx';
import { ServicesShowcase } from '../components/ServicesShowcase.tsx';
import { Link } from '../lib/router.tsx';
import { useScrollProgress } from '../lib/useScrollChoreography.ts';
import type { Product, ProductsApiResponse } from '../types/studio.ts';

export function HomePage() {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const aboutMediaRef = useRef<HTMLDivElement | null>(null);

  useScrollProgress(heroSectionRef, 'through', 0);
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
        setFeaturedProducts(Array.isArray(data.products) ? data.products.slice(0, 6) : []);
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

      {/* 1. HERO — Void Black Kinetic Stage + Scroll-Linked Video Expansion */}
      <section
        ref={heroSectionRef}
        className="huge-hero-section relative overflow-hidden pb-20 pt-14 md:pb-28 md:pt-20 lg:pb-32 lg:pt-24"
      >
        <div
          aria-hidden="true"
          className="huge-hero-aura pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="huge-hero-grid pointer-events-none absolute inset-0"
        />
        <HeroGlassCursor containerRef={heroSectionRef} />

        <div className="container-studio relative z-10">
          {/* Top mega headline block */}
          <div className="huge-hero-headline">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
              <p className="hero-enter font-mono text-xs font-medium tracking-[0.06em] text-[#CCFF00]">
                Digital creative studio · curvestudio.in
              </p>
              <p
                className="hero-enter font-mono text-xs text-[#C8C8D0]"
                style={{ animationDelay: '60ms' }}
              >
                Branding · Web · Mobile · Publishing
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
              <h1
                className="hero-enter display-mega text-[#F7F6F2] lg:col-span-8"
                style={{ animationDelay: '100ms' }}
              >
                Ideas into{' '}
                <span className="text-[#EC008C]">products.</span>
                <span className="mt-1 block">
                  Design into{' '}
                  <span className="text-[#CCFF00]">experiences.</span>
                </span>
              </h1>

              <div
                className="hero-enter flex flex-col items-start gap-6 lg:col-span-4 lg:pb-2"
                style={{ animationDelay: '190ms' }}
              >
                <p className="max-w-md text-[15px] leading-relaxed text-[#D4D4DC] md:text-base">
                  We turn ambitious ideas into websites, mobile applications, brand
                  identities, books, and ready-made digital products built to move people.
                </p>

                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                  <Link
                    to="/contact"
                    className="btn-volt w-full justify-center sm:w-auto"
                  >
                    Let&apos;s Talk
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/products"
                    className="btn-outline-light w-full justify-center sm:w-auto"
                  >
                    Our Work
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DUAL OPPOSING KINETIC MARQUEES */}
      <DisciplineMarquee />

      {/* 3. FULL-BLEED MAGENTA SCROLL-SCRUBBED MANIFESTO */}
      <ScrollManifesto />

      {/* 4. TWO DIVISIONS — Bold Cobalt vs Acid Volt Interactive Panels */}
      <section className="chapter-black py-16 md:py-24">
        <div className="container-studio">
          <Reveal className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-[#CCFF00]">Two divisions</p>
              <h2 className="mt-2 section-heading text-[#F7F6F2]">What we create</h2>
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-[#C8C8D0]">
              Custom creative craft for clients paired with our own catalogue of ready-to-use
              digital products.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
            {/* Division 01: Electric Cobalt */}
            <Reveal delayMs={40} className="lg:col-span-7">
              <Link
                to="/services"
                className="group chapter-cobalt flex h-full flex-col justify-between overflow-hidden rounded-[24px] p-7 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 sm:p-9 lg:p-11"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs font-medium text-[#CCFF00]">
                      01 · Custom studio work
                    </span>
                    <ArrowUpRight className="h-6 w-6 text-white transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                  <h3 className="mt-5 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.0] tracking-[-0.038em] text-white">
                    Creative Services
                  </h3>
                  <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/88 md:text-base">
                    Branding, responsive websites, mobile apps for Android and iOS, social
                    media creatives, print collateral, and book publication design tailored to
                    your goals.
                  </p>
                </div>

                <div className="mt-8 overflow-hidden rounded-2xl border border-white/20">
                  <SafeImage
                    src="/src/assets/images/product_website_template_1797932038089.jpg"
                    alt="Curve Studio custom web and brand design preview"
                    fallbackLabel="Creative Services"
                    className="aspect-[16/8] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                  />
                </div>
              </Link>
            </Reveal>

            {/* Division 02: Acid Volt */}
            <Reveal delayMs={120} className="lg:col-span-5">
              <Link
                to="/products"
                className="group chapter-volt flex h-full flex-col justify-between overflow-hidden rounded-[24px] p-7 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 sm:p-9 lg:p-11"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs font-medium text-[#0A0A0B]/75">
                      02 · Built in-house
                    </span>
                    <ArrowUpRight className="h-6 w-6 text-[#0A0A0B] transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                  <h3 className="mt-5 font-display text-[clamp(2rem,3.4vw,2.85rem)] font-bold leading-[1.0] tracking-[-0.038em] text-[#0A0A0B]">
                    Digital Products
                  </h3>
                  <p className="mt-4 text-[15px] font-medium leading-relaxed text-[#0A0A0B]/85 md:text-base">
                    Ready-made business websites, mobile apps, digital and print books, and
                    printable planners ready to explore.
                  </p>
                </div>

                <div className="mt-8 overflow-hidden rounded-2xl border border-black/15">
                  <SafeImage
                    src="/src/assets/images/product_mobile_app_1797932040338.jpg"
                    alt="Curve Studio ready-made mobile apps and digital products preview"
                    fallbackLabel="Digital Products"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                  />
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. FEATURED PRODUCTS GALLERY — High-contrast polarity shift */}
      <section className="bg-bg-primary py-18 md:py-26">
        <div className="container-studio">
          <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow-label">Catalogue</p>
              <h2 className="mt-2 section-heading text-text-primary">Featured products</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-text-secondary md:text-base">
                Explore websites, mobile apps, books, and printables from Curve Studio.
              </p>
            </div>
            <Link to="/products" className="btn-outline w-fit">
              View all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          {dataSource === 'sample_dev' && (
            <div className="mt-6 rounded-xl border border-border-default bg-surface-elevated px-4 py-3 text-xs text-text-secondary">
              Development preview: showing clearly labelled sample listings because Supabase
              is not configured in this environment.
            </div>
          )}

          {loadingProducts ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="surface-card overflow-hidden">
                  <div className="aspect-[4/3] animate-pulse bg-surface-elevated" />
                  <div className="space-y-3 p-6">
                    <div className="h-3 w-24 animate-pulse rounded bg-surface-elevated" />
                    <div className="h-5 w-44 animate-pulse rounded bg-surface-elevated" />
                    <div className="h-4 w-full animate-pulse rounded bg-surface-elevated" />
                  </div>
                </div>
              ))}
            </div>
          ) : productsError ? (
            <div role="alert" className="alert-error mt-10 p-6">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" />
              <div>
                <p className="font-semibold text-text-primary">{productsError}</p>
                <p className="mt-1 text-text-secondary">
                  Please check back shortly or visit the Products page to retry.
                </p>
              </div>
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="mt-10 surface-card p-10 text-center">
              <p className="text-sm text-text-secondary">
                No featured products are currently published.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product, index) => (
                <Reveal key={product.id} delayMs={Math.min(index * 60, 300)} className="h-full">
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. SCROLL-STICKY STACKED SERVICES DECK — Void Black stage */}
      <section className="chapter-black py-20 md:py-28">
        <div className="container-studio">
          <Reveal className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end md:mb-16">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium text-[#CCFF00]">
                Scroll through our craft
              </p>
              <h2 className="mt-2 section-heading text-[#F7F6F2]">
                Six disciplines. Zero filler.
              </h2>
            </div>
            <Link to="/services" className="btn-outline-light w-fit">
              All service details
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <ServicesShowcase />
        </div>
      </section>

      {/* 7. SCROLL-SYNCHRONIZED PROCESS TIMELINE */}
      <section className="bg-bg-primary py-20 md:py-28">
        <div className="container-studio">
          <ProcessTimeline />
        </div>
      </section>

      {/* 8. ABOUT CURVE STUDIO — Electric Cobalt Band + Parallax Studio Photo */}
      <section className="chapter-cobalt py-20 md:py-28">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            <Reveal className="lg:col-span-6">
              <p className="font-mono text-xs font-medium text-[#CCFF00]">About Curve Studio</p>
              <h2 className="mt-3 display-statement text-white">
                Built by designers who ship.
              </h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">
                Curve Studio pairs bold visual thinking with practical engineering—whether
                building a custom product for a client or releasing digital tools of our own.
              </p>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/80">
                Every decision favours clarity, speed, and unmistakable presence across
                mobile, tablet, and desktop screens.
              </p>
              <div className="mt-9">
                <Link to="/about" className="btn-volt">
                  Read our story
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-6">
              <div
                ref={aboutMediaRef}
                className="overflow-hidden rounded-[24px] border-2 border-white/25 bg-black/20"
                style={{ boxShadow: '12px 12px 0 0 #0A0A0B' }}
              >
                <SafeImage
                  src="/src/assets/images/hero_curve_studio_1797932038504.jpg"
                  alt="Curve Studio workspace"
                  fallbackLabel="Curve Studio"
                  className="parallax-media-img aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAQ — Acid Volt Punchy Contrast Block */}
      <section className="chapter-volt py-20 md:py-28">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <Reveal className="lg:col-span-4">
              <p className="font-mono text-xs font-medium text-[#0A0A0B]/75">Questions</p>
              <h2 className="mt-2 section-heading text-[#0A0A0B]">Quick answers</h2>
              <p className="mt-3 text-[15px] font-medium leading-relaxed text-[#0A0A0B]/80">
                Straightforward details on working together, product delivery, and project
                enquiries.
              </p>
            </Reveal>

            <Reveal delayMs={80} className="lg:col-span-8">
              <FaqAccordion />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 10. CLIENTS & PARTNERS — Honest editorial band (no fabricated logos) */}
      <section className="bg-bg-secondary border-b border-border-subtle py-14 md:py-20">
        <div className="container-studio">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="eyebrow-label">Transparency</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-text-primary md:text-4xl">
                Clients and partners
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                Verified client and partner information will be published here once approved
                for public sharing. We never display placeholder or fabricated brands.
              </p>
            </div>
            <Link to="/contact" className="btn-outline w-fit shrink-0">
              Collaborate with us
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 11. EXPLOSIVE FINAL CTA CURTAIN — Huge Magenta */}
      <section className="chapter-magenta relative overflow-hidden py-24 md:py-36">
        <div className="container-studio relative text-center">
          <Reveal>
            <p className="font-mono text-xs font-medium tracking-[0.06em] text-[#0A0A0B]/80">
              Ready when you are
            </p>
            <h2 className="display-mega mx-auto mt-4 max-w-5xl text-[#0A0A0B]">
              Have an idea?{' '}
              <span className="block text-white">Let&apos;s make it real.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base font-medium leading-relaxed text-[#0A0A0B]/85 md:text-lg">
              Tell us about your website, app, brand identity, or publication—we&apos;ll help
              shape the boldest path forward.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link to="/contact" className="btn-ink min-h-[54px] px-9 text-base">
                Start a conversation
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/products"
                className="btn-outline min-h-[54px] border-black/45 px-8 text-base text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white"
              >
                Explore products
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
