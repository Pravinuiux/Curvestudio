const rowOneItems = [
  'Brand Identity',
  'Web Design',
  'Mobile Apps',
  'Creative Strategy',
  'UI/UX Systems',
  'Product Design',
];

const rowTwoItems = [
  'Digital Products',
  'Books & Ebooks',
  'Printables & Planners',
  'Social Campaigns',
  'Print Collateral',
  'Full-Stack Build',
];

/**
 * Dual opposing kinetic marquee ribbons inspired by bold agency showreels.
 * Pauses gently on hover and stops cleanly under prefers-reduced-motion.
 */
export function DisciplineMarquee() {
  return (
    <section aria-label="Core studio disciplines" className="overflow-x-clip">
      {/* Row 1: Void Black + Acid Volt scrolling left */}
      <div className="marquee-shell chapter-black border-y border-white/10 py-4 md:py-5">
        <div className="marquee-track">
          {[0, 1].map((dupIdx) => (
            <div
              key={`r1-${dupIdx}`}
              aria-hidden={dupIdx === 1}
              className="flex items-center gap-8 pr-8 md:gap-12 md:pr-12"
            >
              {rowOneItems.map((label) => (
                <span
                  key={`r1-${dupIdx}-${label}`}
                  className="inline-flex items-center gap-8 whitespace-nowrap font-display text-xl font-bold tracking-[-0.03em] text-[#CCFF00] md:gap-12 md:text-3xl"
                >
                  <span>{label}</span>
                  <span aria-hidden="true" className="text-[#EC008C]">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Huge Magenta + Void Black scrolling right */}
      <div className="marquee-shell chapter-magenta border-b border-black/15 py-3.5 md:py-4">
        <div className="marquee-track-reverse">
          {[0, 1].map((dupIdx) => (
            <div
              key={`r2-${dupIdx}`}
              aria-hidden={dupIdx === 1}
              className="flex items-center gap-8 pr-8 md:gap-12 md:pr-12"
            >
              {rowTwoItems.map((label) => (
                <span
                  key={`r2-${dupIdx}-${label}`}
                  className="inline-flex items-center gap-8 whitespace-nowrap font-display text-lg font-bold tracking-[-0.025em] text-[#0A0A0B] md:gap-12 md:text-2xl"
                >
                  <span>{label}</span>
                  <span aria-hidden="true" className="text-white">
                    /
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
