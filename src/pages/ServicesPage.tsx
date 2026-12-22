import { ArrowRight, Check } from 'lucide-react';
import { useEffect } from 'react';
import { OrbitalPattern } from '../components/OrbitalPattern.tsx';
import { Seo } from '../components/Seo.tsx';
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

      <section className="section-band-atmosphere relative overflow-hidden border-b border-border-subtle py-14 md:py-20">
        <div aria-hidden="true" className="band-grid-surface pointer-events-none absolute inset-0" />
        <OrbitalPattern variant="band" />
        <div className="container-studio relative">
          <div className="max-w-3xl">
            <p className="eyebrow-label">Creative Services</p>
            <h1 className="mt-3 page-heading">
              Thoughtful design and engineering tailored to your project
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-text-secondary md:text-lg">
              We partner with businesses, founders, authors, and independent creators across
              six core creative and digital disciplines.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            {servicesList.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex min-h-[40px] items-center rounded-xl border border-border-subtle bg-surface-primary px-4 text-sm font-medium text-text-secondary transition-colors hover:border-border-default hover:text-text-primary whitespace-nowrap shrink-0"
              >
                {s.number}. {s.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-16">
        <div className="container-studio divide-y divide-border-subtle">
          {servicesList.map((service) => (
            <article
              key={service.id}
              id={service.id}
              className="scroll-mt-24 py-14 first:pt-4 md:py-16"
            >
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="text-sm font-medium text-brand-accent tabular-nums">
                    {service.number}.
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary md:text-3xl">
                    {service.title}
                  </h2>
                  <p className="mt-4 text-[15px] leading-relaxed text-text-secondary md:text-base">
                    {service.description}
                  </p>

                  <div className="mt-7">
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      className="btn-primary"
                    >
                      Request this service
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                  <div className="surface-card p-6">
                    <h3 className="font-display text-sm font-semibold text-text-primary">
                      What we deliver
                    </h3>
                    <ul className="mt-4 space-y-3">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-text-secondary"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="surface-card p-6">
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
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-subtle-wash border-t border-border-subtle py-16 md:py-20">
        <div className="container-studio text-center">
          <h2 className="section-heading">Not sure which service fits best?</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] text-text-secondary md:text-base">
            Share a brief summary of what you are building and we will help shape the right
            scope together.
          </p>
          <div className="mt-7">
            <Link to="/contact" className="btn-primary min-h-[48px] px-8">
              Start a conversation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
