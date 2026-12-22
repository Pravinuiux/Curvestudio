import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  FileText,
  Layers,
  Megaphone,
  Palette,
  Smartphone,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { OrbitalPattern } from '../components/OrbitalPattern.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Seo } from '../components/Seo.tsx';
import { processSteps, servicesList } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';
import type { Product, ProductsApiResponse } from '../types/studio.ts';

const serviceIcons: Record<string, typeof Palette> = {
  'branding-identity': Palette,
  'website-design-development': Code2,
  'app-design-development': Smartphone,
  'social-media-creatives': Megaphone,
  'print-publication-design': FileText,
  'book-digital-publication-design': BookOpen,
};

export function HomePage() {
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

      {/* 1. Hero with lavender/periwinkle/electric-blue atmosphere, subtle grid, orbital arcs & staggered entrance */}
      <section className="hero-atmosphere relative overflow-hidden border-b border-border-subtle pt-14 pb-16 md:pt-20 md:pb-24">
        <div
          aria-hidden="true"
          className="hero-grid-surface pointer-events-none absolute inset-0"
        />
        <OrbitalPattern variant="hero" />
        <div
          aria-hidden="true"
          className="hero-orb-lavender pointer-events-none absolute -top-24 left-8 h-[380px] w-[380px] rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="hero-orb-blue pointer-events-none absolute -top-28 left-1/4 h-[420px] w-[420px] -translate-x-1/2 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="hero-orb-indigo pointer-events-none absolute top-10 right-1/4 h-[380px] w-[380px] translate-x-1/3 rounded-full blur-3xl"
        />

        <div className="container-studio relative">
          <div className="mx-auto max-w-3xl text-center">
            <p
              className="eyebrow-label hero-enter"
              style={{ animationDelay: '40ms' }}
            >
              Digital Creative Studio · Digital Products
            </p>
            <h1
              className="hero-enter mt-4 font-display text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-text-primary"
              style={{ animationDelay: '110ms' }}
            >
              Ideas into products. Design into experiences.
            </h1>
            <p
              className="hero-enter mx-auto mt-6 max-w-2xl text-[15px] leading-relaxed text-text-secondary md:text-[17px]"
              style={{ animationDelay: '180ms' }}
            >
              We turn ambitious ideas into meaningful digital products through thoughtful
              design, creative thinking, and technology.
            </p>
            <div
              className="hero-enter mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
              style={{ animationDelay: '250ms' }}
            >
              <Link to="/products" className="btn-primary w-full sm:w-auto min-h-[48px] px-7">
                Explore our work
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="btn-outline w-full sm:w-auto min-h-[48px] px-7 backdrop-blur-sm"
              >
                Let&apos;s collaborate
              </Link>
            </div>
          </div>

          <div
            className="hero-enter mt-12 overflow-hidden rounded-[20px] border border-border-subtle bg-surface-primary shadow-[var(--shadow-card)] md:mt-16"
            style={{ animationDelay: '320ms' }}
          >
            <div className="relative aspect-[16/9] w-full">
              <SafeImage
                src="/src/assets/images/hero_curve_studio_1797932038504.jpg"
                alt="Curve Studio minimalist design desk and workspace"
                fallbackLabel="Curve Studio"
                className="h-full w-full object-cover dark:brightness-[0.86] dark:contrast-[1.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: 'var(--hero-image-scrim)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. What we create (selective glass highlight cards over subtle atmospheric wash) */}
      <section className="section-subtle-wash border-b border-border-subtle py-16 md:py-24">
        <div className="container-studio">
          <Reveal className="max-w-2xl">
            <p className="eyebrow-label">Two divisions</p>
            <h2 className="mt-3 section-heading">What we create</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-text-secondary md:text-base">
              Curve Studio operates across two connected divisions—custom creative services
              for clients and ready-made digital products built in-house.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 items-stretch">
            <Reveal delayMs={60} className="h-full">
              <div className="glass-panel flex h-full flex-col justify-between p-7 md:p-9 transition-transform duration-200 hover:-translate-y-1">
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface-elevated text-brand-accent">
                    <Palette className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    Creative Services
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                    Custom branding, websites, mobile applications, social media creatives,
                    print materials, and book design tailored to your business and audience.
                  </p>
                </div>
                <div className="mt-8 border-t border-border-subtle pt-5">
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent transition-colors hover:text-text-primary"
                  >
                    Explore services
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={140} className="h-full">
              <div className="glass-panel flex h-full flex-col justify-between p-7 md:p-9 transition-transform duration-200 hover:-translate-y-1">
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface-elevated text-brand-accent">
                    <Layers className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    Digital Products
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                    Ready-made business websites, mobile applications, digital and physical
                    books, and printable planners accessible through dedicated external
                    platforms.
                  </p>
                </div>
                <div className="mt-8 border-t border-border-subtle pt-5">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent transition-colors hover:text-text-primary"
                  >
                    Browse products
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Featured products */}
      <section className="border-b border-border-subtle py-16 md:py-24">
        <div className="container-studio">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="eyebrow-label">Catalogue</p>
              <h2 className="mt-3 section-heading">Featured products</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                Explore websites, mobile apps, books, and printables from Curve Studio.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent transition-colors hover:text-text-primary whitespace-nowrap shrink-0"
            >
              View full catalogue
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          {dataSource === 'sample_dev' && (
            <div className="mt-6 rounded-xl border border-border-subtle bg-surface-primary px-4 py-3 text-xs text-text-secondary">
              Development preview: showing clearly labelled sample listings because Supabase
              is not configured in this environment.
            </div>
          )}

          {loadingProducts ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="surface-card overflow-hidden">
                  <div className="aspect-[4/3] animate-pulse bg-surface-elevated" />
                  <div className="space-y-3 p-5">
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
                <p className="font-medium text-text-primary">{productsError}</p>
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
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product, index) => (
                <Reveal key={product.id} delayMs={Math.min(index * 60, 300)} className="h-full">
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Services overview */}
      <section className="section-subtle-wash border-b border-border-subtle py-16 md:py-24">
        <div className="container-studio">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="eyebrow-label">Capabilities</p>
              <h2 className="mt-3 section-heading">Our services</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                Six focused disciplines covering brand identity, web, mobile, campaigns,
                print, and publishing.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent transition-colors hover:text-text-primary whitespace-nowrap shrink-0"
            >
              View all service details
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {servicesList.map((service, index) => {
              const Icon = serviceIcons[service.id] || Layers;
              return (
                <Reveal key={service.id} delayMs={Math.min(index * 50, 250)} className="h-full">
                  <Link
                    to={`/services#${service.id}`}
                    className="surface-card surface-card-interactive group flex h-full flex-col p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-elevated text-brand-accent">
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-accent" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-text-primary transition-colors group-hover:text-brand-accent">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      {service.shortDescription}
                    </p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Our process */}
      <section className="border-b border-border-subtle py-16 md:py-24">
        <div className="container-studio">
          <Reveal className="max-w-2xl">
            <p className="eyebrow-label">Workflow</p>
            <h2 className="mt-3 section-heading">Our process</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              A clear five-step rhythm guiding every project from initial conversation to
              launch and improvement.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {processSteps.map((step, index) => (
              <Reveal key={step.title} delayMs={index * 60} className="h-full">
                <div className="surface-card flex h-full flex-col p-6">
                  <div className="flex items-center justify-between text-xs font-medium text-brand-accent tabular-nums">
                    <span>{step.number}</span>
                    {index < processSteps.length - 1 && (
                      <ArrowRight
                        aria-hidden="true"
                        className="hidden h-3.5 w-3.5 text-border-default lg:block"
                      />
                    )}
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-text-primary">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. About Curve Studio */}
      <section className="section-subtle-wash border-b border-border-subtle py-16 md:py-24">
        <div className="container-studio">
          <Reveal className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <p className="eyebrow-label">The studio</p>
              <h2 className="mt-3 section-heading">About Curve Studio</h2>
            </div>
            <div className="md:col-span-7">
              <p className="text-[16px] leading-relaxed text-text-primary md:text-lg">
                Curve Studio pairs thoughtful visual design with practical technology—whether
                building a custom product for a client or releasing tools of our own.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-text-secondary">
                Every decision favours clarity, readability, and calm utility across mobile,
                tablet, and desktop screens.
              </p>
              <div className="mt-8">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent transition-colors hover:text-text-primary"
                >
                  Read our story and approach
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Clients and partners (honest statement, no fake logos) */}
      <section className="border-b border-border-subtle py-14 md:py-18">
        <div className="container-studio">
          <Reveal>
            <div className="glass-panel flex flex-col justify-between gap-4 p-7 md:flex-row md:items-center md:p-9">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-text-primary">
                  Clients and partners
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  Verified client and partner information will be published here once approved
                  for public sharing. We do not display placeholder or fabricated brands.
                </p>
              </div>
              <Link to="/contact" className="btn-secondary w-fit">
                Collaborate with us
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="section-band-atmosphere relative overflow-hidden py-20 md:py-28">
        <div
          aria-hidden="true"
          className="band-grid-surface pointer-events-none absolute inset-0"
        />
        <OrbitalPattern variant="cta" />
        <div
          aria-hidden="true"
          className="cta-ambient-glow pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[340px] max-w-4xl rounded-full blur-2xl"
        />
        <div className="container-studio relative text-center">
          <Reveal>
            <h2 className="mx-auto max-w-2xl font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.12] tracking-tight text-text-primary">
              Have an idea? Let&apos;s make it real.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-text-secondary md:text-base">
              Tell us about your website, app, brand identity, or publication—let&apos;s plan
              the right path forward.
            </p>
            <div className="mt-8">
              <Link to="/contact" className="btn-primary min-h-[48px] px-8">
                Start a conversation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
