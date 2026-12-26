import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { servicesList } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';

interface DeckPalette {
  bg: string;
  ink: string;
  muted: string;
  border: string;
  rule: string;
  accent: string;
  btnClass: string;
}

const deckPalettes: DeckPalette[] = [
  {
    bg: 'bg-[#EC008C]',
    ink: 'text-[#0A0A0B]',
    muted: 'text-[#0A0A0B]/80',
    border: 'border-black/20',
    rule: 'border-black/20',
    accent: 'text-white',
    btnClass: 'btn-ink',
  },
  {
    bg: 'bg-[#2547FF]',
    ink: 'text-white',
    muted: 'text-white/82',
    border: 'border-white/20',
    rule: 'border-white/20',
    accent: 'text-[#CCFF00]',
    btnClass: 'btn-volt',
  },
  {
    bg: 'bg-[#CCFF00]',
    ink: 'text-[#0A0A0B]',
    muted: 'text-[#0A0A0B]/80',
    border: 'border-black/20',
    rule: 'border-black/20',
    accent: 'text-[#EC008C]',
    btnClass: 'btn-ink',
  },
  {
    bg: 'bg-[#F7F6F2]',
    ink: 'text-[#0A0A0B]',
    muted: 'text-[#34343B]',
    border: 'border-black/15',
    rule: 'border-black/15',
    accent: 'text-[#C80077]',
    btnClass: 'btn-primary',
  },
  {
    bg: 'bg-[#18181E]',
    ink: 'text-[#F7F6F2]',
    muted: 'text-[#C8C8D0]',
    border: 'border-white/15',
    rule: 'border-white/15',
    accent: 'text-[#CCFF00]',
    btnClass: 'btn-volt',
  },
  {
    bg: 'bg-[#EC008C]',
    ink: 'text-[#0A0A0B]',
    muted: 'text-[#0A0A0B]/80',
    border: 'border-black/20',
    rule: 'border-black/20',
    accent: 'text-white',
    btnClass: 'btn-ink',
  },
];

/**
 * Scroll-sticky stacked service chapter deck.
 * On desktop each bold color-blocked chapter physically stacks over the previous one
 * as the visitor scrolls through Curve Studio's six core creative disciplines.
 */
export function ServicesShowcase() {
  return (
    <div className="space-y-6 lg:space-y-8">
      {servicesList.map((service, index) => {
        const theme = deckPalettes[index % deckPalettes.length];
        const stickyTopPx = 80 + index * 14;

        return (
          <article
            key={service.id}
            style={{ top: `${stickyTopPx}px`, zIndex: index + 1 }}
            className={`service-deck-card overflow-hidden ${theme.bg} ${theme.ink} ${theme.border} p-7 sm:p-9 lg:p-12`}
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left: Giant index + Title + Description */}
              <div className="lg:col-span-6">
                <div className="flex items-baseline gap-4">
                  <span
                    className={`font-mono text-sm font-medium tabular-nums ${theme.muted}`}
                  >
                    {service.number} / 0{servicesList.length}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-bold leading-[1.02] tracking-[-0.038em]">
                  {service.title}
                </h3>

                <p className={`mt-4 max-w-xl text-[15px] leading-relaxed md:text-base ${theme.muted}`}>
                  {service.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    to={`/contact?service=${encodeURIComponent(service.title)}`}
                    className={theme.btnClass}
                  >
                    Start this project
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={`/services#${service.id}`}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-semibold underline-offset-4 hover:underline ${theme.ink}`}
                  >
                    Full details
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Right: Clean deliverables checklist */}
              <div className={`border-t pt-6 lg:col-span-5 lg:col-start-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 ${theme.rule}`}>
                <p className={`font-mono text-xs font-medium tracking-[0.04em] ${theme.muted}`}>
                  What we deliver
                </p>
                <ul className="mt-4 space-y-3">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className={`flex items-start gap-3 text-[15px] font-medium leading-snug ${theme.ink}`}
                    >
                      <Check
                        aria-hidden="true"
                        className={`mt-0.5 h-4 w-4 shrink-0 ${theme.accent}`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
