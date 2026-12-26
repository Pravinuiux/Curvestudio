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
    <div className="divide-y divide-black/20 border-y border-black/20">
      {faqItems.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => setOpenIndex((prev) => (prev === idx ? -1 : idx))}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${idx}`}
              className="group flex w-full items-center justify-between gap-4 py-6 text-left md:py-7"
            >
              <span className="flex min-w-0 items-baseline gap-4 md:gap-6">
                <span className="font-mono text-xs font-medium text-[#0A0A0B]/70 tabular-nums shrink-0 md:text-sm">
                  0{idx + 1}
                </span>
                <span className="font-display text-lg font-bold leading-snug tracking-[-0.025em] text-[#0A0A0B] transition-transform duration-200 group-hover:translate-x-1 md:text-2xl">
                  {item.question}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/35 text-[#0A0A0B] transition-all duration-300 ${
                  isOpen
                    ? 'rotate-45 border-[#0A0A0B] bg-[#0A0A0B] text-[#CCFF00]'
                    : 'group-hover:bg-[#0A0A0B] group-hover:text-[#CCFF00]'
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
                <p className="max-w-3xl pb-7 pl-8 pr-6 text-[15px] font-medium leading-relaxed text-[#0A0A0B]/85 md:pl-12 md:text-base">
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
