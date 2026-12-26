import { ArrowRight, Check } from 'lucide-react';
import { useEffect } from 'react';
import { Reveal } from '../components/Reveal.tsx';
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

      <section className="inner-band-magenta border-b border-black/15 py-16 md:py-24">
        <div className="container-studio">
          <div className="max-w-4xl">
            <p className="font-mono text-xs font-medium text-[#0A0A0B]/75">
              Creative Services
            </p>
            <h1 className="mt-3 page-heading text-[#0A0A0B]">
              Bold design and engineering tailored to your project
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] font-medium leading-relaxed text-[#0A0A0B]/85 md:text-lg">
              We partner with businesses, founders, authors, and independent creators across
              six core creative and digital disciplines.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-2.5">
            {servicesList.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex min-h-[42px] items-center rounded-full border border-black/25 bg-black/10 px-4 font-display text-sm font-semibold text-[#0A0A0B] transition-colors hover:bg-[#0A0A0B] hover:text-[#CCFF00] whitespace-nowrap shrink-0"
              >
                <span className="mr-2 font-mono text-xs opacity-70">{s.number}.</span>
                {s.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-bg-primary py-10 md:py-16">
        <div className="container-studio divide-y divide-border-subtle">
          {servicesList.map((service) => (
            <article
              key={service.id}
              id={service.id}
              className="scroll-mt-24 py-14 first:pt-6 md:py-20"
            >
              <Reveal className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="font-mono text-sm font-medium text-[#EC008C] tabular-nums">
                    {service.number} / 0{servicesList.length}
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-bold leading-[1.05] tracking-[-0.035em] text-text-primary md:text-4xl">
                    {service.title}
                  </h2>
                  <p className="mt-4 text-[15px] leading-relaxed text-text-secondary md:text-base">
                    {service.description}
                  </p>

                  <div className="mt-8">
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
                  <div className="surface-card p-6 md:p-7">
                    <h3 className="font-mono text-xs font-medium text-brand-accent">
                      What we deliver
                    </h3>
                    <ul className="mt-5 space-y-3.5">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-text-primary"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EC008C]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="surface-card p-6 md:p-7">
                    <h3 className="font-mono text-xs font-medium text-text-muted">Benefits</h3>
                    <ul className="mt-5 space-y-3.5">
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
              </Reveal>
            </article>
          ))}
        </div>
      </section>

      <section className="chapter-black border-t border-white/12 py-20 md:py-24">
        <div className="container-studio text-center">
          <h2 className="section-heading text-[#F7F6F2]">
            Not sure which service fits best?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] text-[#C8C8D0] md:text-base">
            Share a brief summary of what you are building and we will help shape the right
            scope together.
          </p>
          <div className="mt-8">
            <Link to="/contact" className="btn-volt min-h-[50px] px-8">
              Start a conversation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
