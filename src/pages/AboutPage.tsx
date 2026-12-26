import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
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

      {/* Intro */}
      <section className="inner-band-black border-b border-white/12 py-16 md:py-24">
        <div className="container-studio">
          <div className="max-w-4xl">
            <p className="font-mono text-xs font-medium text-[#CCFF00]">About Curve Studio</p>
            <h1 className="mt-3 page-heading text-[#F7F6F2]">
              Independent craft at the intersection of{' '}
              <span className="text-[#EC008C]">design</span> and{' '}
              <span className="text-[#CCFF00]">technology.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#C8C8D0] md:text-lg">
              Curve Studio was built around a clear conviction: digital products and visual
              identities stand out when clarity, utility, and bold restraint guide every
              decision.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="bg-bg-primary py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow-label">Our story</p>
              <h2 className="mt-2 section-heading text-text-primary">
                A studio that also ships its own products
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-text-secondary md:text-base">
                We operate as both a client-focused creative studio and a maker of ready-made
                digital products. Building websites, mobile applications, books, and
                printable tools alongside bespoke engagements keeps us close to the practical
                craft of shipping real work.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-text-secondary md:text-base">
                Whether a project begins as a rough sketch or an evolving roadmap, we focus
                on reducing complexity and shaping experiences that feel unmistakable across
                devices.
              </p>
            </Reveal>
            <div className="lg:col-span-6">
              <div
                ref={mediaRef}
                className="overflow-hidden rounded-[24px] border-2 border-border-default bg-surface-primary"
                style={{ boxShadow: '10px 10px 0 0 #EC008C' }}
              >
                <SafeImage
                  src="/src/assets/images/hero_curve_studio_1797932038504.jpg"
                  alt="Curve Studio minimalist workspace"
                  fallbackLabel="Curve Studio Workspace"
                  className="parallax-media-img aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission — Bold Cobalt & Volt Color Blocks */}
      <section className="chapter-black py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Reveal className="h-full">
              <div className="chapter-cobalt flex h-full flex-col justify-between rounded-[24px] p-8 md:p-11">
                <p className="font-mono text-xs font-medium text-[#CCFF00]">Vision</p>
                <h2 className="mt-5 font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white">
                  Make bold, thoughtful digital design enduring
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-white/88 md:text-base">
                  To shape digital products and brand systems that remain clear, useful, and
                  dependable well beyond short-lived trends.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={90} className="h-full">
              <div className="chapter-volt flex h-full flex-col justify-between rounded-[24px] p-8 md:p-11">
                <p className="font-mono text-xs font-medium text-[#0A0A0B]/75">Mission</p>
                <h2 className="mt-5 font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0B]">
                  Turn ambitious ideas into well-built experiences
                </h2>
                <p className="mt-4 text-[15px] font-medium leading-relaxed text-[#0A0A0B]/85 md:text-base">
                  To pair confident creative direction with solid engineering across custom
                  services and ready-made digital tools.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Capabilities & Approach */}
      <section className="bg-bg-primary py-16 md:py-24">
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
                  <li key={service.id} className="font-display text-base font-semibold text-text-primary">
                    <span className="mr-3 font-mono text-xs text-[#EC008C] tabular-nums">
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
                {processSteps.map((step, index) => (
                  <Reveal
                    key={step.title}
                    delayMs={Math.min(index * 50, 250)}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-baseline"
                  >
                    <div className="flex items-baseline gap-3 sm:col-span-4">
                      <span className="font-mono text-xs font-medium text-[#EC008C] tabular-nums">
                        {step.number}.
                      </span>
                      <h3 className="font-display text-lg font-bold text-text-primary">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-text-secondary sm:col-span-8 md:text-[15px]">
                      {step.description}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="chapter-magenta py-18 md:py-24">
        <div className="container-studio">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-[-0.035em] text-[#0A0A0B] md:text-4xl">
                Interested in working together?
              </h2>
              <p className="mt-2 text-[15px] font-medium leading-relaxed text-[#0A0A0B]/85">
                Verified client and partner details will be shared only with explicit
                permission. Reach out to discuss your next project or product enquiry.
              </p>
            </div>
            <Link to="/contact" className="btn-ink shrink-0">
              Let&apos;s Talk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
