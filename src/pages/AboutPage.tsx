import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { OrionixCard } from '../components/OrionixCard.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Seo } from '../components/Seo.tsx';
import { processSteps, servicesList } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';
import { useScrollProgress } from '../lib/useScrollChoreography.ts';

export function AboutPage() {
  const mediaRef = useRef<HTMLDivElement | null>(null);
  useScrollProgress(mediaRef, 'through', 0.5);

  return (
    <div>
      <Seo
        title="About — Curve Studio"
        description="Learn about Curve Studio's story, vision, mission, capabilities, and creative approach to building digital products and brand experiences."
        path="/about"
      />

      <section className="orionix-hero-stage border-b border-border-subtle py-16 md:py-24">
        <div aria-hidden="true" className="orionix-glow-backdrop" />
        <div className="container-studio relative z-10">
          <div className="max-w-3xl">
            <p className="eyebrow-label">About Curve Studio</p>
            <h1 className="mt-3 page-heading text-text-primary">
              Independent craft at the intersection of design and technology.
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-text-secondary md:text-lg">
              Curve Studio was built around a clear conviction: digital products and visual
              identities stand out when clarity, utility, and restraint guide every decision.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow-label">Our story</p>
              <h2 className="mt-3 section-heading text-text-primary">
                A studio that also ships its own products
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-text-secondary">
                We operate as both a client-focused creative studio and a maker of ready-made
                digital products. Building websites, mobile applications, books, and
                printable tools alongside bespoke engagements keeps us close to the practical
                craft of shipping real work.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-text-secondary">
                Whether a project begins as a rough sketch or an evolving roadmap, we focus
                on reducing complexity and shaping experiences that work reliably across every
                screen size.
              </p>
            </Reveal>

            <div className="lg:col-span-6">
              <div
                ref={mediaRef}
                className="overflow-hidden rounded-[20px] border border-border-default bg-surface-primary"
              >
                <SafeImage
                  src="/src/assets/images/mobile_app_hero_clean_1798305210847.jpg"
                  alt="Curve Studio mobile app showcase featuring floating translucent glass interface cards"
                  fallbackLabel="Mobile App Showcase"
                  className="parallax-media-img aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-band-tinted py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Reveal className="h-full">
              <OrionixCard className="flex h-full flex-col justify-between p-7 sm:p-9">
                <div className="relative z-10">
                  <p className="eyebrow-label">Vision</p>
                  <h2 className="mt-5 font-display text-2xl font-semibold leading-[1.12] tracking-[-0.025em] text-text-primary sm:text-3xl">
                    Make thoughtful digital design enduring
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                    To shape digital products and brand systems that remain clear, useful, and
                    dependable well beyond short-lived trends.
                  </p>
                </div>
              </OrionixCard>
            </Reveal>

            <Reveal delayMs={80} className="h-full">
              <OrionixCard className="flex h-full flex-col justify-between p-7 sm:p-9">
                <div className="relative z-10">
                  <p className="eyebrow-label">Mission</p>
                  <h2 className="mt-5 font-display text-2xl font-semibold leading-[1.12] tracking-[-0.025em] text-text-primary sm:text-3xl">
                    Turn ambitious ideas into well-built experiences
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                    To pair confident creative direction with solid engineering across custom
                    services and ready-made digital tools.
                  </p>
                </div>
              </OrionixCard>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="section-heading text-text-primary">Our capabilities</h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                Brand identity, interface design, full-stack web and mobile engineering, and
                print/editorial craft under one roof.
              </p>
              <ul className="mt-6 space-y-3 border-t border-border-subtle pt-6">
                {servicesList.map((service) => (
                  <li key={service.id} className="font-display text-base font-medium text-text-primary">
                    <span className="mr-3 font-mono text-xs text-brand-accent tabular-nums">
                      {service.number}.
                    </span>
                    {service.title}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <h2 className="section-heading text-text-primary">Our creative approach</h2>
              <div className="mt-6 divide-y divide-border-subtle border-y border-border-subtle">
                {processSteps.map((step, index) => (
                  <Reveal
                    key={step.title}
                    delayMs={Math.min(index * 45, 220)}
                    className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline"
                  >
                    <div className="flex items-baseline gap-3 sm:col-span-4">
                      <span className="font-mono text-xs text-brand-accent tabular-nums">
                        {step.number}.
                      </span>
                      <h3 className="font-display text-base font-semibold text-text-primary">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-text-secondary sm:col-span-8">
                      {step.description}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-studio">
          <div className="orionix-cta-panel flex flex-col items-start justify-between gap-6 px-6 py-12 sm:px-12 md:flex-row md:items-center md:py-16">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-[#FFFFFF] md:text-3xl">
                Interested in working together?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/75 md:text-[15px]">
                Verified client and partner details will be shared only with explicit
                permission. Reach out to discuss your next project or product enquiry.
              </p>
            </div>
            <Link to="/contact" className="btn-primary w-full shrink-0 sm:w-auto">
              Start a conversation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
