interface ClientLogo {
  id: string;
  name: string;
  glyph: 'circle' | 'square' | 'diamond' | 'arc' | 'bars' | 'triangle' | 'ring' | 'plus';
}

const ALL_CLIENTS: ClientLogo[] = [
  { id: 'aura', name: 'Aura Skincare', glyph: 'circle' },
  { id: 'botanica', name: 'Botanica Flora', glyph: 'arc' },
  { id: 'monolith', name: 'Monolith', glyph: 'square' },
  { id: 'aether', name: 'Aether Audio', glyph: 'ring' },
  { id: 'solis', name: 'Solis Living', glyph: 'diamond' },
  { id: 'kora', name: 'Kora Apparel', glyph: 'triangle' },
  { id: 'verve', name: 'Verve Coffee', glyph: 'bars' },
  { id: 'nori', name: 'Nori Studio', glyph: 'plus' },
  { id: 'volta', name: 'Volta Sound', glyph: 'circle' },
  { id: 'atelier', name: 'Atelier Nine', glyph: 'square' },
  { id: 'lumen', name: 'Lumen Labs', glyph: 'diamond' },
  { id: 'forma', name: 'Forma Goods', glyph: 'bars' },
  { id: 'tempo', name: 'Tempo Fit', glyph: 'triangle' },
  { id: 'cove', name: 'Cove Stay', glyph: 'arc' },
  { id: 'kinetix', name: 'Kinetix Co', glyph: 'plus' },
  { id: 'marigold', name: 'Marigold Press', glyph: 'ring' },
  { id: 'harbor', name: 'Harbor Health', glyph: 'square' },
  { id: 'saffron', name: 'Saffron Table', glyph: 'circle' },
  { id: 'drift', name: 'Drift Mobility', glyph: 'arc' },
  { id: 'north', name: 'North Craft', glyph: 'diamond' },
];

function ClientGlyph({ type }: { type: ClientLogo['glyph'] }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 text-text-muted transition-colors duration-200 group-hover:text-[#FF5500]"
      fill="none"
    >
      {type === 'circle' && <circle cx="12" cy="12" r="7" fill="currentColor" />}
      {type === 'square' && <rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor" />}
      {type === 'diamond' && <polygon points="12,3 21,12 12,21 3,12" fill="currentColor" />}
      {type === 'triangle' && <polygon points="12,4 21,19 3,19" fill="currentColor" />}
      {type === 'ring' && <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="3.2" />}
      {type === 'arc' && (
        <path
          d="M5 17a7 7 0 0 1 14 0"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}
      {type === 'bars' && (
        <>
          <rect x="4" y="6" width="4" height="12" rx="1.5" fill="currentColor" />
          <rect x="10" y="9" width="4" height="9" rx="1.5" fill="currentColor" />
          <rect x="16" y="4" width="4" height="14" rx="1.5" fill="currentColor" />
        </>
      )}
      {type === 'plus' && (
        <path
          d="M12 4v16M4 12h16"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function WorkClientsMarquee() {
  return (
    <section
      aria-label="Our 20 plus clients"
      className="relative overflow-hidden border-y border-border-subtle bg-bg-primary py-16 md:py-24"
    >
      <div className="container-studio text-center">
        <p className="eyebrow-label">Trusted Partners</p>
        <h2 className="mt-3 font-display text-[clamp(2rem,4.4vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-text-primary tabular-nums">
          Our <span className="text-[#FF5500]">20+</span> clients
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-text-secondary md:text-[15px]">
          Founders, independent brands, and growing product teams we have collaborated with across
          branding, websites, mobile apps, and print.
        </p>
      </div>

      {/* Single-line seamless auto-scrolling loop (pauses smoothly on hover) */}
      <div className="curve-marquee-viewport relative mt-12 overflow-hidden py-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-bg-primary to-transparent sm:w-28 md:w-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-bg-primary to-transparent sm:w-28 md:w-40"
        />

        <div className="curve-marquee-track items-center">
          {/* Primary track */}
          <div className="flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14 md:gap-16 md:pr-16">
            {ALL_CLIENTS.map((client) => (
              <div
                key={client.id}
                className="group flex shrink-0 items-center gap-2.5 text-text-secondary transition-colors duration-200 hover:text-text-primary"
              >
                <ClientGlyph type={client.glyph} />
                <span className="whitespace-nowrap font-display text-lg font-semibold tracking-[-0.03em] sm:text-xl">
                  {client.name}
                </span>
              </div>
            ))}
          </div>

          {/* Seamless duplicate track for zero-jump infinite loop */}
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14 md:gap-16 md:pr-16"
          >
            {ALL_CLIENTS.map((client) => (
              <div
                key={`dup-${client.id}`}
                className="group flex shrink-0 items-center gap-2.5 text-text-secondary transition-colors duration-200 hover:text-text-primary"
              >
                <ClientGlyph type={client.glyph} />
                <span className="whitespace-nowrap font-display text-lg font-semibold tracking-[-0.03em] sm:text-xl">
                  {client.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
