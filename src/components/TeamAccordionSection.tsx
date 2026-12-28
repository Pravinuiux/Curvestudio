import { useState } from 'react';
import { Reveal } from './Reveal.tsx';
import { SafeImage } from './SafeImage.tsx';

interface TeamMember {
  number: string;
  role: string;
  shortRole: string;
  summary: string;
  image: string;
}

const teamMembers: TeamMember[] = [
  {
    number: '01',
    role: 'Founder',
    shortRole: 'Founder',
    summary:
      'Leads creative direction, product vision, and studio strategy from first idea through launch.',
    image: '/src/assets/images/team_founder_1798473908990.jpg',
  },
  {
    number: '02',
    role: 'Product Designer',
    shortRole: 'Product',
    summary:
      'Shapes clear user journeys, interface systems, and calm everyday digital experiences.',
    image: '/src/assets/images/team_product_designer_1798473908158.jpg',
  },
  {
    number: '03',
    role: 'Fashion Designer',
    shortRole: 'Fashion',
    summary:
      'Brings editorial silhouette sensibility, texture balance, and tactile visual direction.',
    image: '/src/assets/images/team_fashion_designer_1798473908126.jpg',
  },
  {
    number: '04',
    role: 'Software Developer',
    shortRole: 'Developer',
    summary:
      'Engineers fast, accessible web and mobile applications built cleanly for real-world use.',
    image: '/src/assets/images/team_software_developer_1798473908582.jpg',
  },
  {
    number: '05',
    role: 'Digital Marketing Executive',
    shortRole: 'Marketing',
    summary:
      'Drives thoughtful launch campaigns, brand storytelling, and measurable audience reach.',
    image: '/src/assets/images/team_digital_marketing_1798473909519.jpg',
  },
];

/**
 * Interactive expanding portrait accordion for the About page "Our Team" section,
 * modeled after the uploaded video reference. Hovering (or tapping on mobile) expands
 * any role strip smoothly to reveal the full portrait and discipline summary.
 */
export function TeamAccordionSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="section-band-tinted py-16 md:py-24">
      <div className="container-studio">
        <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow-label">Our Team</p>
            <h2 className="mt-3 section-heading text-text-primary">
              The roles behind the craft
              <span className="text-[#FF5500]">.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary md:text-[15px]">
            A multidisciplinary studio spanning strategy, product design, fashion direction,
            engineering, and digital growth.
          </p>
        </Reveal>

        {/* Single expanding portrait row on desktop; sleek vertical accordion stack on mobile */}
        <Reveal delayMs={80} className="mt-10">
          <div className="flex flex-col gap-3.5 lg:h-[490px] lg:flex-row lg:gap-4">
            {teamMembers.map((member, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={member.number}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  aria-expanded={isActive}
                  aria-label={`${member.role} — ${member.summary}`}
                  className={`group relative overflow-hidden rounded-[22px] border text-left transition-[flex-grow,height,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-[#FF5500] ${
                    isActive
                      ? 'h-[360px] border-[#FF5500] shadow-[var(--shadow-card-hover)] sm:h-[400px] lg:h-full lg:flex-[3.4]'
                      : 'h-[96px] border-border-subtle hover:border-[#FF5500]/60 sm:h-[112px] lg:h-full lg:flex-[0.9]'
                  }`}
                >
                  {/* Full-bleed portrait photo keeping faces cleanly centered */}
                  <SafeImage
                    src={member.image}
                    alt={`${member.role} sample portrait`}
                    fallbackLabel={member.role}
                    className={`h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'scale-[1.01]' : 'scale-[1.06] grayscale-[18%] group-hover:grayscale-0'
                    }`}
                  />

                  {/* High-contrast bottom dark scrim for crisp white typography */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                      isActive
                        ? 'bg-gradient-to-t from-[#000000]/90 via-[#000000]/32 to-transparent'
                        : 'bg-gradient-to-t from-[#000000]/88 via-[#000000]/42 to-[#000000]/18'
                    }`}
                  />

                  {/* Active expanded card caption (bottom-left role & bio + bottom-right index) */}
                  <div
                    className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 transition-all duration-400 sm:p-7 ${
                      isActive
                        ? 'translate-y-0 opacity-100 delay-100'
                        : 'pointer-events-none translate-y-4 opacity-0'
                    }`}
                  >
                    <div className="min-w-0 max-w-md">
                      <p className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF5500]">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#FF5500]" />
                        <span>Curve Studio · {member.number}</span>
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#FFFFFF] sm:text-3xl">
                        {member.role}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/80 sm:text-sm">
                        {member.summary}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="hidden shrink-0 font-display text-4xl font-semibold leading-none tracking-[-0.05em] text-white/80 tabular-nums sm:block"
                    >
                      {member.number}
                    </span>
                  </div>

                  {/* Collapsed desktop strip — vertical rotated label matching video reference */}
                  <div
                    aria-hidden={isActive}
                    className={`pointer-events-none absolute inset-0 hidden items-end justify-center pb-7 transition-opacity duration-300 lg:flex ${
                      isActive ? 'opacity-0' : 'opacity-100 delay-100'
                    }`}
                  >
                    <span
                      className="whitespace-nowrap font-display text-lg font-semibold tracking-[-0.02em] text-[#FFFFFF]"
                      style={{
                        writingMode: 'vertical-rl',
                        transform: 'rotate(180deg)',
                      }}
                    >
                      {member.shortRole}
                    </span>
                  </div>

                  {/* Collapsed mobile strip — clean horizontal role label */}
                  <div
                    aria-hidden={isActive}
                    className={`pointer-events-none absolute inset-0 flex items-center justify-between px-5 transition-opacity duration-300 lg:hidden ${
                      isActive ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <span className="font-display text-base font-semibold tracking-[-0.02em] text-[#FFFFFF]">
                      {member.role}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#FF5500] tabular-nums">
                      {member.number}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>

        <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
          Representative sample portraits shown · Verified member profiles added upon approval
        </p>
      </div>
    </section>
  );
}
