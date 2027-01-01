import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useSiteContent } from '../lib/SiteContentContext.tsx';

export function FaqAccordion() {
  const { sitePages } = useSiteContent();
  const faqItems = sitePages.home.faqItems;
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="divide-y divide-border-subtle border-y border-border-subtle">
      {faqItems.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={`${idx}-${item.question}`}>
            <button
              type="button"
              onClick={() => setOpenIndex((prev) => (prev === idx ? -1 : idx))}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${idx}`}
              className="group flex w-full items-center justify-between gap-4 py-6 text-left"
            >
              <span className="font-display text-base font-medium leading-snug tracking-[-0.015em] text-text-primary transition-colors group-hover:text-brand-accent md:text-lg">
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 ${
                  isOpen
                    ? 'rotate-45 border-brand-accent bg-brand-glow text-brand-accent'
                    : 'border-border-default text-text-secondary group-hover:border-border-strong group-hover:text-text-primary'
                }`}
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>

            <div
              id={`faq-panel-${idx}`}
              data-open={isOpen}
              className="accordion-grid"
            >
              <div className="accordion-inner">
                <p className="max-w-2xl pb-6 pr-10 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
