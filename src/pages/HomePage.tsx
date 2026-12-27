import { AlertCircle, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FaqAccordion } from '../components/FaqAccordion.tsx';
import { OrionixCard } from '../components/OrionixCard.tsx';
import { ProcessDialScroll } from '../components/ProcessDialScroll.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Seo } from '../components/Seo.tsx';
import { ServicesScrollStack } from '../components/ServicesScrollStack.tsx';
import { Link } from '../lib/router.tsx';
import { useScrollProgress } from '../lib/useScrollChoreography.ts';
import type { Product, ProductsApiResponse } from '../types/studio.ts';

const studioPillars = [
  {
    number: '01',
    title: 'Brand & Identity',
    description:
      'Logos, typography systems, color guidelines, and stationery built for cohesive recognition across digital and print.',
  },
  {
    number: '02',
    title: 'Web & Mobile Apps',
    description:
      'Fast responsive websites and calm Android and iOS interfaces engineered for clarity, speed, and everyday utility.',
  },
  {
    number: '03',
    title: 'Books & Printables',
    description:
      'Editorial covers, interior typesetting, print collateral, and downloadable planning kits formatted cleanly for press.',
  },
];

export function HomePage() {
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const aboutMediaRef = useRef<HTMLDivElement | null>(null);

  useScrollProgress(showcaseRef, 'through', 0.5);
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
        setFeaturedProducts(Array.isArray(data.products) ? data.products.slice(0, 4) : []);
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

      {/* 1. HERO — Orionix Black / White / Orange Spotlight & Scroll-Scaled Showcase */}
      <section className="orionix-hero-stage pt-16 pb-20 sm:pt-24 sm:pb-24 lg:pt-28 lg:pb-28">
        <div aria-hidden="true" className="orionix-glow-backdrop" />
        <div aria-hidden="true" className="orionix-grid-backdrop" />

        <div className="container-studio relative z-10">
          <div className="mx-auto max-w-4xl text-center">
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
              className="hero-enter mx-auto mt-6 max-w-2xl text-[15px] leading-relaxed text-text-secondary sm:text-base md:text-lg"
              style={{ animationDelay: '280ms' }}
            >
              A digital creative studio and products platform building brand identities,
              responsive websites, mobile apps, books, and ready-made digital tools.
            </p>

            <div
              className="hero-enter mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
              style={{ animationDelay: '360ms' }}
            >
              <Link to="/contact" className="btn-primary min-h-[46px] w-full px-6 sm:w-auto">
                Start a project
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products" className="btn-outline min-h-[46px] w-full px-6 sm:w-auto">
                Explore works
              </Link>
            </div>
          </div>

          {/* Wide Hero Showcase Frame with scroll-linked scale settle */}
          <div
            ref={showcaseRef}
            className="orionix-hero-showcase hero-enter mx-auto mt-14 max-w-6xl sm:mt-18"
            style={{ animationDelay: '440ms' }}
          >
            <div className="overflow-hidden rounded-[22px] border border-border-default bg-surface-primary p-2.5 shadow-[var(--shadow-card-hover)] sm:p-3.5">
              <div className="grid grid-cols-1 gap-2.5 sm:gap-3.5 md:grid-cols-12">
                <div className="overflow-hidden rounded-[14px] border border-border-subtle md:col-span-7">
                  <SafeImage
                    src="/src/assets/images/hero_curve_studio_1797932038504.jpg"
                    alt="Curve Studio workspace and design showcase"
                    fallbackLabel="Curve Studio"
                    className="aspect-[16/10] h-full w-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:col-span-5 md:grid-cols-1">
                  <div className="overflow-hidden rounded-[14px] border border-border-subtle">
                    <SafeImage
                      src="/src/assets/images/product_website_template_1797932038089.jpg"
                      alt="Curve Studio website design preview"
                      fallbackLabel="Websites"
                      className="aspect-[16/9] h-full w-full object-cover"
                    />
                  </div>
                  <div className="overflow-hidden rounded-[14px] border border-border-subtle">
                    <SafeImage
                      src="/src/assets/images/product_mobile_app_1797932040338.jpg"
                      alt="Curve Studio mobile application showcase"
                      fallbackLabel="Mobile Apps"
                      className="aspect-[16/9] h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STUDIO OVERVIEW — Asymmetric Bento Grid with Orange Spotlight Sheen */}
      <section className="section-divider py-20 md:py-28">
        <div className="container-studio">
          <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow-label">Studio overview</p>
              <h2 className="mt-3 section-heading text-text-primary">
                Two creative engines under one roof.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-text-secondary md:text-[15px]">
              Custom client craft paired with our own catalogue of ready-to-launch digital
              products, books, and printables.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Reveal delayMs={40} className="lg:col-span-7">
              <OrionixCard className="group h-full p-6 sm:p-8">
                <Link to="/services" className="relative z-10 flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="font-mono text-xs text-[#FF5500] tabular-nums">
                          01 · Custom studio work
                        </span>
                        <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-text-primary sm:text-3xl">
                          Creative Services
                        </h3>
                      </div>
                      <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-text-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5500]" />
                    </div>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary md:text-[15px]">
                      Branding, custom websites, Android and iOS mobile apps, social media
                      creatives, print collateral, and book publication design tailored to your
                      business.
                    </p>
                  </div>
                  <div className="mt-7 overflow-hidden rounded-[12px] border border-border-subtle">
                    <SafeImage
                      src="/src/assets/images/product_website_commerce_1797932038735.jpg"
                      alt="Curve Studio custom web and brand design"
                      fallbackLabel="Creative Services"
                      className="aspect-[16/8] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
              </OrionixCard>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-5">
              <OrionixCard className="group h-full p-6 sm:p-8">
                <Link to="/products" className="relative z-10 flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="font-mono text-xs text-[#FF5500] tabular-nums">
                          02 · Built in-house
                        </span>
                        <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-text-primary sm:text-3xl">
                          Digital Products
                        </h3>
                      </div>
                      <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-text-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5500]" />
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                      Ready-made websites, mobile apps, digital and print books, and printable
                      planners ready to explore.
                    </p>
                  </div>
                  <div className="mt-7 overflow-hidden rounded-[12px] border border-border-subtle">
                    <SafeImage
                      src="/src/assets/images/product_book_edition_1797932040419.jpg"
                      alt="Curve Studio books and digital publications"
                      fallbackLabel="Digital Products"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
              </OrionixCard>
            </Reveal>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {studioPillars.map((pillar, idx) => (
              <Reveal key={pillar.number} delayMs={60 + idx * 60}>
                <OrionixCard className="h-full p-6 sm:p-7">
                  <div className="relative z-10">
                    <span className="font-mono text-xs font-semibold text-[#FF5500] tabular-nums">
                      {pillar.number}.
                    </span>
                    <h3 className="mt-3 font-display text-lg font-semibold tracking-[-0.02em] text-text-primary">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      {pillar.description}
                    </p>
                  </div>
                </OrionixCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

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
              View all works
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
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="surface-card overflow-hidden">
                  <div className="aspect-[16/10] animate-pulse bg-surface-hover" />
                  <div className="space-y-3 p-6">
                    <div className="h-3 w-24 animate-pulse rounded bg-surface-hover" />
                    <div className="h-6 w-48 animate-pulse rounded bg-surface-hover" />
                    <div className="h-4 w-full animate-pulse rounded bg-surface-hover" />
                  </div>
                </div>
              ))}
            </div>
          ) : productsError ? (
            <div role="alert" className="alert-error mt-10 p-6">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5500]" />
              <div>
                <p className="font-semibold text-text-primary">{productsError}</p>
                <p className="mt-1 text-text-secondary">
                  Please check back shortly or visit the Works page to retry.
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
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {featuredProducts.map((product, index) => (
                <Reveal key={product.id} delayMs={Math.min(index * 70, 260)} className="h-full">
                  <ProductCard product={product} variant="featured" />
                </Reveal>
              ))}
            </div>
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
                  Explore works
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
