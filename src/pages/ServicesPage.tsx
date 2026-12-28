import { ArrowRight, Check } from 'lucide-react';
import { useEffect } from 'react';
import { OrionixCard } from '../components/OrionixCard.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { Seo } from '../components/Seo.tsx';
import { ServicesArcCarousel } from '../components/ServicesArcCarousel.tsx';
import { servicesList } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';

export function ServicesPage() {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      }
    }
  }, []);

  return (
    <div>
      <Seo
        title="Creative Services — Curve Studio"
        description="Explore branding, website design and development, mobile app design, social media creatives, print, and book design services from Curve Studio."
        path="/services"
      />

      <section className="orionix-hero-stage py-14 md:py-20">
        <div aria-hidden="true" className="orionix-glow-backdrop" />
        <div className="container-studio relative z-10">
          <div className="max-w-3xl">
            <p className="eyebrow-label">Creative Services</p>
            <h1 className="mt-3 page-heading text-text-primary">
              Design and engineering tailored to your project.
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-text-secondary md:text-lg">
              We partner with businesses, founders, authors, and independent creators across
              six core creative and digital disciplines.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {servicesList.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-lg border border-border-default bg-surface-primary px-3.5 font-display text-sm font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
              >
                <span className="mr-2 font-mono text-xs text-brand-accent tabular-nums">
                  {s.number}
                </span>
                {s.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Curved ticked-arc scroll animation showcasing all 6 services */}
      <ServicesArcCarousel />

      <section className="section-divider py-12 md:py-16">
        <div className="container-studio divide-y divide-border-subtle">
          {servicesList.map((service) => (
            <article
              key={service.id}
              id={service.id}
              className="scroll-mt-24 py-14 first:pt-6 md:py-20"
            >
              <Reveal className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="font-mono text-xs font-medium text-brand-accent tabular-nums">
                    {service.number} / 0{servicesList.length}
                  </p>
                  <h2 className="mt-3 font-display text-2xl font-semibold leading-[1.1] tracking-[-0.03em] text-text-primary md:text-3xl">
                    {service.title}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                    {service.description}
                  </p>

                  <div className="mt-7">
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      className="btn-primary w-full sm:w-auto"
                    >
                      Request this service
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
                  <OrionixCard className="p-6">
                    <div className="relative z-10">
                      <h3 className="font-display text-sm font-semibold text-text-primary">
                        What we deliver
                      </h3>
                      <ul className="mt-4 space-y-3">
                        {service.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-text-primary"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </OrionixCard>

                  <OrionixCard className="p-6">
                    <div className="relative z-10">
                      <h3 className="font-display text-sm font-semibold text-text-primary">
                        Benefits
                      </h3>
                      <ul className="mt-4 space-y-3">
                        {service.benefits.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-text-secondary"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </OrionixCard>
                </div>
              </Reveal>
            </article>
          ))}
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-studio">
          <div className="orionix-cta-panel px-6 py-14 text-center sm:px-12 md:py-20">
            <h2 className="section-heading text-[#FFFFFF]">
              Not sure which service fits best?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
              Share a brief summary of what you are building and we will help shape the right
              scope together.
            </p>
            <div className="mt-8">
              <Link to="/contact" className="btn-primary w-full px-7 sm:w-auto">
                Start a conversation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
