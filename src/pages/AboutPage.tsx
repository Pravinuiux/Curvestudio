import { ArrowRight } from 'lucide-react';
import { OrbitalPattern } from '../components/OrbitalPattern.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Seo } from '../components/Seo.tsx';
import { processSteps, servicesList } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';

export function AboutPage() {
  return (
    <div>
      <Seo
        title="About — Curve Studio"
        description="Learn about Curve Studio's story, vision, mission, capabilities, and creative approach to building digital products and brand experiences."
        path="/about"
      />

      {/* Intro */}
      <section className="section-band-atmosphere relative overflow-hidden border-b border-border-subtle py-14 md:py-20">
        <div aria-hidden="true" className="band-grid-surface pointer-events-none absolute inset-0" />
        <OrbitalPattern variant="band" />
        <div className="container-studio relative">
          <div className="max-w-3xl">
            <p className="eyebrow-label">About Curve Studio</p>
            <h1 className="mt-3 page-heading">
              Independent craft at the intersection of design and technology
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-text-secondary md:text-lg">
              Curve Studio was built around a clear conviction: digital products and visual
              identities work best when clarity, utility, and restraint guide every decision.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <h2 className="section-heading">Our story</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-text-secondary md:text-base">
                We operate as both a client-focused creative studio and a maker of ready-made
                digital products. Building websites, mobile applications, books, and
                printable tools alongside bespoke engagements keeps us close to the practical
                craft of shipping real work.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-text-secondary md:text-base">
                Whether a project begins as a rough sketch or an evolving roadmap, we focus
                on reducing complexity and shaping experiences that feel intuitive across
                devices.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[20px] border border-border-subtle bg-surface-primary">
                <SafeImage
                  src="/src/assets/images/hero_curve_studio_1797932038504.jpg"
                  alt="Curve Studio minimalist workspace"
                  fallbackLabel="Curve Studio Workspace"
                  className="aspect-[16/10] w-full object-cover dark:brightness-[0.86]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section-subtle-wash border-t border-border-subtle py-16 md:py-20">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="surface-card p-8">
              <p className="eyebrow-label">Vision</p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary">
                Make thoughtful digital design accessible and enduring
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                To shape digital products and brand systems that remain clear, useful, and
                dependable well beyond short-lived visual trends.
              </p>
            </div>
            <div className="surface-card p-8">
              <p className="eyebrow-label">Mission</p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary">
                Turn ambitious ideas into practical, well-built experiences
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                To pair clear creative direction with solid engineering across custom
                services and ready-made digital tools.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities & Approach */}
      <section className="border-t border-border-subtle py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="section-heading">Our capabilities</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                Brand identity, interface design, full-stack web and mobile engineering, and
                print/editorial craft under one roof.
              </p>
              <ul className="mt-6 space-y-3 border-t border-border-subtle pt-6">
                {servicesList.map((service) => (
                  <li key={service.id} className="text-sm font-medium text-text-primary">
                    <span className="mr-3 text-brand-accent tabular-nums">
                      {service.number}.
                    </span>
                    {service.title}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <h2 className="section-heading">Our creative approach</h2>
              <div className="mt-6 divide-y divide-border-subtle border-y border-border-subtle">
                {processSteps.map((step) => (
                  <div
                    key={step.title}
                    className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline"
                  >
                    <div className="flex items-baseline gap-3 sm:col-span-4">
                      <span className="text-xs font-medium text-brand-accent tabular-nums">
                        {step.number}.
                      </span>
                      <h3 className="font-display text-base font-semibold text-text-primary">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-text-secondary sm:col-span-8">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Clients & Partners note + CTA */}
      <section className="section-subtle-wash border-t border-border-subtle py-16 md:py-20">
        <div className="container-studio">
          <div className="surface-card flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center md:p-10">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-text-primary">
                Interested in working together?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Verified client and partner details will be shared only with explicit
                permission. Reach out to discuss your next project or product enquiry.
              </p>
            </div>
            <Link to="/contact" className="btn-primary">
              Let&apos;s Talk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
