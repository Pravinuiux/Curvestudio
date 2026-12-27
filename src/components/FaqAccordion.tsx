import { Plus } from 'lucide-react';
import { useState } from 'react';

const faqItems = [
  {
    question: 'What types of projects does Curve Studio take on?',
    answer:
      'We work across brand identity, custom websites, Android and iOS mobile applications, social media creatives, print collateral, and book or digital publication design—alongside our own catalogue of ready-made digital products.',
  },
  {
    question: 'How do I start a project enquiry?',
    answer:
      'Send us your name and email address through the contact form. Phone or WhatsApp number, service selection, and project details are optional, so you can reach out quickly and share more context when we reply.',
  },
  {
    question: 'How are ready-made digital products delivered?',
    answer:
      'Digital editions and printable kits are fulfilled externally through Creatly, physical print books through Amazon, and mobile apps through their respective app stores. Website products use a direct purchase enquiry so we can coordinate setup and delivery.',
  },
  {
    question: 'Can I customize a ready-made business website?',
    answer:
      'Yes. Submit an enquiry from the website product detail page and share your brand, content, or feature requirements so we can tailor the launch scope to your business.',
  },
  {
    question: 'Do you support both web and mobile responsiveness?',
    answer:
      'Every website and interface we design is built and checked for mobile, tablet, and desktop layouts with clear typography, light and dark theme considerations, and reduced-motion accessibility.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="divide-y divide-border-subtle border-y border-border-subtle">
      {faqItems.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question}>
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
