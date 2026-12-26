import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { processSteps } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';
import { useActiveScrollStep, useScrollProgress } from '../lib/useScrollChoreography.ts';

/**
 * Scroll-synchronized process storytelling block.
 * As the visitor scrolls past each step, the sticky mega-numeral and live
 * magenta progress rail update seamlessly.
 */
export function ProcessTimeline() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const activeStep = useActiveScrollStep(wrapperRef, processSteps.length);
  useScrollProgress(wrapperRef, 'through', 1);

  const current = processSteps[activeStep] || processSteps[0];

  return (
    <div ref={wrapperRef} className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
      {/* Sticky Mega Numeral Column */}
      <div className="lg:col-span-5 lg:sticky lg:top-24">
        <p className="eyebrow-label">Workflow</p>
        <h2 className="mt-3 section-heading">How we build it</h2>

        <div className="mt-8 hidden items-end gap-5 lg:flex">
          <span
            key={current.number}
            className="hero-enter font-display text-[clamp(5rem,10vw,8.5rem)] font-bold leading-[0.82] tracking-[-0.055em] text-[#EC008C] tabular-nums"
          >
            {current.number}
          </span>
          <div className="pb-2">
            <p className="font-mono text-xs text-text-muted tabular-nums">
              Step {current.number} of 0{processSteps.length}
            </p>
            <p className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-text-primary">
              {current.title}
            </p>
          </div>
        </div>

        <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-text-secondary">
          A clear five-step rhythm guiding every website, app, identity, and publication
          from rough idea to launch.
        </p>

        <div className="mt-8">
          <Link to="/contact" className="btn-primary">
            Start with Discover
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Right Column: Vertical scroll-scrubbed rail + 5 bold step chapters */}
      <div className="relative lg:col-span-7">
        <div
          aria-hidden="true"
          className="process-progress-track absolute bottom-2 left-0 top-2 hidden w-[3px] rounded-full sm:block"
        >
          <div
            className="process-progress-fill h-full w-full rounded-full"
            style={{
              transform: 'scaleY(var(--scroll-p, 0.2))',
            }}
          />
        </div>

        <ol className="divide-y divide-border-subtle border-y border-border-subtle sm:pl-9">
          {processSteps.map((step, index) => {
            const isActive = index === activeStep;
            return (
              <li
                key={step.title}
                data-scroll-step={index}
                className={`py-8 transition-opacity duration-300 md:py-11 ${
                  isActive ? 'opacity-100' : 'opacity-65 lg:hover:opacity-100'
                }`}
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className={`font-mono text-sm font-medium tabular-nums transition-colors ${
                      isActive ? 'text-[#EC008C]' : 'text-text-muted'
                    }`}
                  >
                    {step.number}.
                  </span>
                  <div>
                    <h3
                      className={`font-display text-2xl font-bold tracking-[-0.03em] transition-colors md:text-4xl ${
                        isActive ? 'text-text-primary' : 'text-text-secondary'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-text-secondary md:text-base">
                      {step.description}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
