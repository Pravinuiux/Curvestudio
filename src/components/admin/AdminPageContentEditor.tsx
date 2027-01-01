import { ChevronDown, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  DEFAULT_ALL_PAGES_CONTENT,
  type AllPagesContent,
  type EditableFaqItem,
  type EditablePrivacySection,
  type EditableProcessStep,
  type EditableServiceEntry,
} from '../../lib/pageContentDefaults.ts';

type PageKey = keyof AllPagesContent;

interface AdminPageContentEditorProps {
  draftPages: AllPagesContent;
  saving: boolean;
  onChange: (next: AllPagesContent) => void;
  onSave: () => Promise<void>;
}

const PAGE_TABS: Array<{ key: PageKey; label: string; route: string }> = [
  { key: 'home', label: 'Home', route: '/' },
  { key: 'products', label: 'Products', route: '/products' },
  { key: 'services', label: 'Services', route: '/services' },
  { key: 'about', label: 'About', route: '/about' },
  { key: 'contact', label: 'Contact', route: '/contact' },
  { key: 'privacy', label: 'Privacy', route: '/privacy' },
];

function SectionAccordion({
  id,
  title,
  subtitle,
  isOpen,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  subtitle: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-primary transition-colors">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`section-panel-${id}`}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-bg-secondary/60"
      >
        <div>
          <h3 className="font-display text-base font-semibold text-text-primary">{title}</h3>
          <p className="mt-0.5 text-xs text-text-muted">{subtitle}</p>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#FF5500] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={`section-panel-${id}`}
          className="space-y-4 border-t border-border-subtle px-5 py-5"
        >
          {children}
        </div>
      )}
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  maxLength = 200,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="form-label text-xs">{label}</label>
      <input
        type="text"
        maxLength={maxLength}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="form-input mt-1 text-sm"
      />
    </div>
  );
}

function AreaField({
  label,
  value,
  onChange,
  rows = 3,
  maxLength = 1200,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="form-label text-xs">{label}</label>
      <textarea
        rows={rows}
        maxLength={maxLength}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="form-textarea mt-1 text-sm"
      />
    </div>
  );
}

export function AdminPageContentEditor({
  draftPages,
  saving,
  onChange,
  onSave,
}: AdminPageContentEditorProps) {
  const [activePage, setActivePage] = useState<PageKey>('home');
  const [openSection, setOpenSection] = useState<string>('home-hero');

  const toggle = (id: string) => {
    setOpenSection((prev) => (prev === id ? '' : id));
  };

  const selectPage = (page: PageKey) => {
    setActivePage(page);
    setOpenSection(`${page}-hero`);
  };

  const updatePage = <K extends PageKey>(key: K, patch: Partial<AllPagesContent[K]>) => {
    onChange({
      ...draftPages,
      [key]: { ...draftPages[key], ...patch },
    });
  };

  const resetCurrentPage = () => {
    onChange({
      ...draftPages,
      [activePage]: structuredClone(DEFAULT_ALL_PAGES_CONTENT[activePage]),
    });
  };

  const activeMeta = PAGE_TABS.find((p) => p.key === activePage) || PAGE_TABS[0];

  // Helpers for dynamic lists
  const updateProcessStep = (idx: number, patch: Partial<EditableProcessStep>) => {
    const next = draftPages.home.processSteps.map((step, i) =>
      i === idx ? { ...step, ...patch } : step,
    );
    updatePage('home', { processSteps: next });
  };

  const updateFaq = (idx: number, patch: Partial<EditableFaqItem>) => {
    const next = draftPages.home.faqItems.map((item, i) =>
      i === idx ? { ...item, ...patch } : item,
    );
    updatePage('home', { faqItems: next });
  };

  const addFaq = () => {
    if (draftPages.home.faqItems.length >= 20) return;
    updatePage('home', {
      faqItems: [
        ...draftPages.home.faqItems,
        { question: 'New question?', answer: 'Write your answer here.' },
      ],
    });
  };

  const removeFaq = (idx: number) => {
    updatePage('home', {
      faqItems: draftPages.home.faqItems.filter((_, i) => i !== idx),
    });
  };

  const updateService = (idx: number, patch: Partial<EditableServiceEntry>) => {
    const next = draftPages.services.services.map((svc, i) =>
      i === idx ? { ...svc, ...patch } : svc,
    );
    updatePage('services', { services: next });
  };

  const addService = () => {
    if (draftPages.services.services.length >= 16) return;
    const n = draftPages.services.services.length + 1;
    updatePage('services', {
      services: [
        ...draftPages.services.services,
        {
          id: `service-${Date.now()}`,
          number: String(n).padStart(2, '0'),
          title: 'New Service',
          shortDescription: 'Short summary of this service.',
          description: 'Full description explaining how this service helps clients.',
          deliverables: ['Deliverable 1', 'Deliverable 2'],
          benefits: ['Clear benefit 1', 'Clear benefit 2'],
        },
      ],
    });
  };

  const removeService = (idx: number) => {
    if (draftPages.services.services.length <= 1) return;
    const filtered = draftPages.services.services
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, number: String(i + 1).padStart(2, '0') }));
    updatePage('services', { services: filtered });
  };

  const updatePrivacySection = (idx: number, patch: Partial<EditablePrivacySection>) => {
    const next = draftPages.privacy.sections.map((sec, i) =>
      i === idx ? { ...sec, ...patch } : sec,
    );
    updatePage('privacy', { sections: next });
  };

  const addPrivacySection = () => {
    if (draftPages.privacy.sections.length >= 20) return;
    const n = draftPages.privacy.sections.length + 1;
    updatePage('privacy', {
      sections: [
        ...draftPages.privacy.sections,
        { heading: `${n}. New Policy Section`, body: 'Write policy details here.' },
      ],
    });
  };

  const removePrivacySection = (idx: number) => {
    updatePage('privacy', {
      sections: draftPages.privacy.sections.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF5500]/40 bg-surface-primary p-4">
        <div>
          <p className="text-sm font-medium text-text-primary">
            Editing <span className="text-[#FF5500]">{activeMeta.label} Page</span> ({activeMeta.route})
          </p>
          <p className="text-xs text-text-secondary">
            Pick a page, open any section below, update the copy, and click{' '}
            <strong className="text-text-primary">Save page content</strong> to publish live.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetCurrentPage}
            className="btn-outline min-h-[40px] px-4 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset {activeMeta.label}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void onSave()}
            className="btn-primary min-h-[40px] px-5 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save page content'}
          </button>
        </div>
      </div>

      {/* Page Selector Row */}
      <div
        role="tablist"
        aria-label="Website pages"
        className="flex flex-wrap items-center gap-2"
      >
        {PAGE_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activePage === tab.key}
            onClick={() => selectPage(tab.key)}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-4 font-display text-xs font-semibold transition-colors sm:text-sm ${
              activePage === tab.key
                ? 'bg-[#FF5500] text-[#000000]'
                : 'border border-border-subtle bg-surface-primary text-text-secondary hover:border-[#FF5500] hover:text-text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================================================================= */}
      {/* HOME PAGE                                                         */}
      {/* ================================================================= */}
      {activePage === 'home' && (
        <div className="space-y-3">
          <SectionAccordion
            id="home-hero"
            title="1. Hero Section"
            subtitle="Main headline, intro copy, buttons, and globe hint at the top of the home page"
            isOpen={openSection === 'home-hero'}
            onToggle={() => toggle('home-hero')}
          >
            <TextField
              label="Eyebrow label"
              value={draftPages.home.heroEyebrow}
              onChange={(v) => updatePage('home', { heroEyebrow: v })}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Headline line 1"
                value={draftPages.home.heroTitleLine1}
                onChange={(v) => updatePage('home', { heroTitleLine1: v })}
              />
              <TextField
                label="Headline line 2 (Signal Orange)"
                value={draftPages.home.heroTitleLine2}
                onChange={(v) => updatePage('home', { heroTitleLine2: v })}
              />
            </div>
            <AreaField
              label="Hero subtitle"
              rows={3}
              value={draftPages.home.heroSubtitle}
              onChange={(v) => updatePage('home', { heroSubtitle: v })}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <TextField
                label="Primary button"
                value={draftPages.home.heroPrimaryCta}
                onChange={(v) => updatePage('home', { heroPrimaryCta: v })}
              />
              <TextField
                label="Secondary button"
                value={draftPages.home.heroSecondaryCta}
                onChange={(v) => updatePage('home', { heroSecondaryCta: v })}
              />
              <TextField
                label="Globe interaction hint"
                value={draftPages.home.heroHint}
                onChange={(v) => updatePage('home', { heroHint: v })}
              />
            </div>
          </SectionAccordion>

          <SectionAccordion
            id="home-engines"
            title="2. Studio Overview (Two Engines)"
            subtitle="Curved sweeping heading and the two rising Creative Services / Digital Products cards"
            isOpen={openSection === 'home-engines'}
            onToggle={() => toggle('home-engines')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.home.enginesEyebrow}
                onChange={(v) => updatePage('home', { enginesEyebrow: v })}
              />
              <TextField
                label="Curved headline"
                value={draftPages.home.enginesHeading}
                onChange={(v) => updatePage('home', { enginesHeading: v })}
              />
            </div>
            <AreaField
              label="Section subtitle"
              rows={2}
              value={draftPages.home.enginesSubtitle}
              onChange={(v) => updatePage('home', { enginesSubtitle: v })}
            />
            <div className="grid grid-cols-1 gap-5 pt-2 lg:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF5500]">
                  Left Card
                </p>
                <TextField
                  label="Card label"
                  value={draftPages.home.engine1Label}
                  onChange={(v) => updatePage('home', { engine1Label: v })}
                />
                <TextField
                  label="Card title"
                  value={draftPages.home.engine1Title}
                  onChange={(v) => updatePage('home', { engine1Title: v })}
                />
                <AreaField
                  label="Card body"
                  rows={3}
                  value={draftPages.home.engine1Body}
                  onChange={(v) => updatePage('home', { engine1Body: v })}
                />
              </div>

              <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF5500]">
                  Right Card
                </p>
                <TextField
                  label="Card label"
                  value={draftPages.home.engine2Label}
                  onChange={(v) => updatePage('home', { engine2Label: v })}
                />
                <TextField
                  label="Card title"
                  value={draftPages.home.engine2Title}
                  onChange={(v) => updatePage('home', { engine2Title: v })}
                />
                <AreaField
                  label="Card body"
                  rows={3}
                  value={draftPages.home.engine2Body}
                  onChange={(v) => updatePage('home', { engine2Body: v })}
                />
              </div>
            </div>
          </SectionAccordion>

          <SectionAccordion
            id="home-services"
            title="3. Services Stack Header"
            subtitle="Heading above the sticky services cards (edit individual services in the Services page tab)"
            isOpen={openSection === 'home-services'}
            onToggle={() => toggle('home-services')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.home.servicesEyebrow}
                onChange={(v) => updatePage('home', { servicesEyebrow: v })}
              />
              <TextField
                label="Button label"
                value={draftPages.home.servicesCta}
                onChange={(v) => updatePage('home', { servicesCta: v })}
              />
            </div>
            <TextField
              label="Heading"
              value={draftPages.home.servicesHeading}
              onChange={(v) => updatePage('home', { servicesHeading: v })}
            />
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.home.servicesSubtitle}
              onChange={(v) => updatePage('home', { servicesSubtitle: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="home-featured"
            title="4. Featured Products Header"
            subtitle="Heading above the 3-card expanding featured products row"
            isOpen={openSection === 'home-featured'}
            onToggle={() => toggle('home-featured')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.home.featuredEyebrow}
                onChange={(v) => updatePage('home', { featuredEyebrow: v })}
              />
              <TextField
                label="Link button label"
                value={draftPages.home.featuredCta}
                onChange={(v) => updatePage('home', { featuredCta: v })}
              />
            </div>
            <TextField
              label="Heading"
              value={draftPages.home.featuredHeading}
              onChange={(v) => updatePage('home', { featuredHeading: v })}
            />
            <TextField
              label="Subtitle"
              value={draftPages.home.featuredSubtitle}
              onChange={(v) => updatePage('home', { featuredSubtitle: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="home-process"
            title="5. Process Dial Section"
            subtitle="Heading and all 5 rotating dial process steps and tags"
            isOpen={openSection === 'home-process'}
            onToggle={() => toggle('home-process')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.home.processEyebrow}
                onChange={(v) => updatePage('home', { processEyebrow: v })}
              />
              <TextField
                label="Heading"
                value={draftPages.home.processHeading}
                onChange={(v) => updatePage('home', { processHeading: v })}
              />
            </div>

            <div className="space-y-4 pt-2">
              {draftPages.home.processSteps.map((step, idx) => (
                <div
                  key={`${step.number}-${idx}`}
                  className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4"
                >
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF5500]">
                    Step {step.number}
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <TextField
                      label="Number"
                      maxLength={6}
                      value={step.number}
                      onChange={(v) => updateProcessStep(idx, { number: v })}
                    />
                    <div className="sm:col-span-3">
                      <TextField
                        label="Step title"
                        maxLength={120}
                        value={step.title}
                        onChange={(v) => updateProcessStep(idx, { title: v })}
                      />
                    </div>
                  </div>
                  <AreaField
                    label="Description"
                    rows={2}
                    maxLength={600}
                    value={step.description}
                    onChange={(v) => updateProcessStep(idx, { description: v })}
                  />
                  <TextField
                    label="Tags (comma separated)"
                    maxLength={240}
                    value={step.tags.join(', ')}
                    onChange={(v) =>
                      updateProcessStep(idx, {
                        tags: v
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean)
                          .slice(0, 8),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </SectionAccordion>

          <SectionAccordion
            id="home-about"
            title="6. About Spotlight Section"
            subtitle="Heading, body copy, note, and button beside the spotlight image"
            isOpen={openSection === 'home-about'}
            onToggle={() => toggle('home-about')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.home.aboutEyebrow}
                onChange={(v) => updatePage('home', { aboutEyebrow: v })}
              />
              <TextField
                label="Button label"
                value={draftPages.home.aboutCta}
                onChange={(v) => updatePage('home', { aboutCta: v })}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Heading prefix"
                value={draftPages.home.aboutHeadingPrefix}
                onChange={(v) => updatePage('home', { aboutHeadingPrefix: v })}
              />
              <TextField
                label="Heading highlighted word (Signal Orange)"
                value={draftPages.home.aboutHeadingHighlight}
                onChange={(v) => updatePage('home', { aboutHeadingHighlight: v })}
              />
            </div>
            <AreaField
              label="Body paragraph"
              rows={3}
              value={draftPages.home.aboutBody}
              onChange={(v) => updatePage('home', { aboutBody: v })}
            />
            <AreaField
              label="Small verification note"
              rows={2}
              value={draftPages.home.aboutNote}
              onChange={(v) => updatePage('home', { aboutNote: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="home-faq"
            title="7. FAQ Section"
            subtitle={`Section header and ${draftPages.home.faqItems.length} editable questions & answers`}
            isOpen={openSection === 'home-faq'}
            onToggle={() => toggle('home-faq')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.home.faqEyebrow}
                onChange={(v) => updatePage('home', { faqEyebrow: v })}
              />
              <TextField
                label="Heading"
                value={draftPages.home.faqHeading}
                onChange={(v) => updatePage('home', { faqHeading: v })}
              />
            </div>
            <TextField
              label="Subtitle"
              value={draftPages.home.faqSubtitle}
              onChange={(v) => updatePage('home', { faqSubtitle: v })}
            />

            <div className="space-y-3 pt-2">
              {draftPages.home.faqItems.map((item, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF5500]">
                      Question {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFaq(idx)}
                      className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#FF5500]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                  <TextField
                    label="Question"
                    maxLength={240}
                    value={item.question}
                    onChange={(v) => updateFaq(idx, { question: v })}
                  />
                  <AreaField
                    label="Answer"
                    rows={3}
                    maxLength={1500}
                    value={item.answer}
                    onChange={(v) => updateFaq(idx, { answer: v })}
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addFaq}
              disabled={draftPages.home.faqItems.length >= 20}
              className="btn-outline min-h-[38px] px-4 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add question
            </button>
          </SectionAccordion>

          <SectionAccordion
            id="home-cta"
            title="8. Final Call-to-Action"
            subtitle="Closing banner at the bottom of the home page"
            isOpen={openSection === 'home-cta'}
            onToggle={() => toggle('home-cta')}
          >
            <TextField
              label="Eyebrow"
              value={draftPages.home.ctaEyebrow}
              onChange={(v) => updatePage('home', { ctaEyebrow: v })}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Headline line 1"
                value={draftPages.home.ctaTitleLine1}
                onChange={(v) => updatePage('home', { ctaTitleLine1: v })}
              />
              <TextField
                label="Headline line 2 (Signal Orange)"
                value={draftPages.home.ctaTitleLine2}
                onChange={(v) => updatePage('home', { ctaTitleLine2: v })}
              />
            </div>
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.home.ctaSubtitle}
              onChange={(v) => updatePage('home', { ctaSubtitle: v })}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Primary button"
                value={draftPages.home.ctaPrimary}
                onChange={(v) => updatePage('home', { ctaPrimary: v })}
              />
              <TextField
                label="Secondary button"
                value={draftPages.home.ctaSecondary}
                onChange={(v) => updatePage('home', { ctaSecondary: v })}
              />
            </div>
          </SectionAccordion>
        </div>
      )}

      {/* ================================================================= */}
      {/* PRODUCTS PAGE                                                     */}
      {/* ================================================================= */}
      {activePage === 'products' && (
        <div className="space-y-3">
          <SectionAccordion
            id="products-hero"
            title="1. 3D Tunnel Hero Section"
            subtitle="Centered text and buttons over the scrolling 3D perspective tunnel"
            isOpen={openSection === 'products-hero'}
            onToggle={() => toggle('products-hero')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.products.heroEyebrow}
                onChange={(v) => updatePage('products', { heroEyebrow: v })}
              />
              <TextField
                label="Scroll hint"
                value={draftPages.products.heroScrollHint}
                onChange={(v) => updatePage('products', { heroScrollHint: v })}
              />
            </div>
            <TextField
              label="Main heading"
              value={draftPages.products.heroHeading}
              onChange={(v) => updatePage('products', { heroHeading: v })}
            />
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.products.heroSubtitle}
              onChange={(v) => updatePage('products', { heroSubtitle: v })}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Primary button"
                value={draftPages.products.heroPrimaryCta}
                onChange={(v) => updatePage('products', { heroPrimaryCta: v })}
              />
              <TextField
                label="Secondary button"
                value={draftPages.products.heroSecondaryCta}
                onChange={(v) => updatePage('products', { heroSecondaryCta: v })}
              />
            </div>
          </SectionAccordion>

          <SectionAccordion
            id="products-catalogue"
            title="2. Catalogue Controls & Empty State"
            subtitle="Search placeholder and message shown when no products match a filter"
            isOpen={openSection === 'products-catalogue'}
            onToggle={() => toggle('products-catalogue')}
          >
            <TextField
              label="Search input placeholder"
              value={draftPages.products.searchPlaceholder}
              onChange={(v) => updatePage('products', { searchPlaceholder: v })}
            />
            <TextField
              label="No results title"
              value={draftPages.products.emptyTitle}
              onChange={(v) => updatePage('products', { emptyTitle: v })}
            />
            <TextField
              label="No results subtitle"
              value={draftPages.products.emptySubtitle}
              onChange={(v) => updatePage('products', { emptySubtitle: v })}
            />
          </SectionAccordion>
        </div>
      )}

      {/* ================================================================= */}
      {/* SERVICES PAGE                                                     */}
      {/* ================================================================= */}
      {activePage === 'services' && (
        <div className="space-y-3">
          <SectionAccordion
            id="services-hero"
            title="1. Hero Section"
            subtitle="Top banner heading and intro copy on the Services page"
            isOpen={openSection === 'services-hero'}
            onToggle={() => toggle('services-hero')}
          >
            <TextField
              label="Eyebrow"
              value={draftPages.services.heroEyebrow}
              onChange={(v) => updatePage('services', { heroEyebrow: v })}
            />
            <TextField
              label="Heading"
              value={draftPages.services.heroHeading}
              onChange={(v) => updatePage('services', { heroHeading: v })}
            />
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.services.heroSubtitle}
              onChange={(v) => updatePage('services', { heroSubtitle: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="services-list"
            title="2. All Services (Synced across entire site)"
            subtitle={`${draftPages.services.services.length} services — updates Home stack, Services carousel, About capabilities, Contact dropdown, and Footer`}
            isOpen={openSection === 'services-list'}
            onToggle={() => toggle('services-list')}
          >
            <div className="space-y-4">
              {draftPages.services.services.map((svc, idx) => (
                <div
                  key={svc.id}
                  className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF5500]">
                      {svc.number} · {svc.title || 'Service'}
                    </span>
                    {draftPages.services.services.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeService(idx)}
                        className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#FF5500]"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <TextField
                      label="Number"
                      maxLength={6}
                      value={svc.number}
                      onChange={(v) => updateService(idx, { number: v })}
                    />
                    <div className="sm:col-span-3">
                      <TextField
                        label="Service title"
                        maxLength={120}
                        value={svc.title}
                        onChange={(v) => updateService(idx, { title: v })}
                      />
                    </div>
                  </div>
                  <AreaField
                    label="Short description (cards & previews)"
                    rows={2}
                    maxLength={400}
                    value={svc.shortDescription}
                    onChange={(v) => updateService(idx, { shortDescription: v })}
                  />
                  <AreaField
                    label="Full description (service details)"
                    rows={3}
                    maxLength={1200}
                    value={svc.description}
                    onChange={(v) => updateService(idx, { description: v })}
                  />
                  <AreaField
                    label="Deliverables (one per line)"
                    rows={3}
                    maxLength={1200}
                    value={svc.deliverables.join('\n')}
                    onChange={(v) =>
                      updateService(idx, {
                        deliverables: v
                          .split('\n')
                          .map((d) => d.trim())
                          .filter(Boolean)
                          .slice(0, 12),
                      })
                    }
                  />
                  <AreaField
                    label="Benefits (one per line)"
                    rows={2}
                    maxLength={1200}
                    value={svc.benefits.join('\n')}
                    onChange={(v) =>
                      updateService(idx, {
                        benefits: v
                          .split('\n')
                          .map((b) => b.trim())
                          .filter(Boolean)
                          .slice(0, 10),
                      })
                    }
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addService}
              disabled={draftPages.services.services.length >= 16}
              className="btn-outline min-h-[38px] px-4 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add service
            </button>
          </SectionAccordion>

          <SectionAccordion
            id="services-cta"
            title="3. Bottom Call-to-Action"
            subtitle="Closing section below the services showcase"
            isOpen={openSection === 'services-cta'}
            onToggle={() => toggle('services-cta')}
          >
            <TextField
              label="Heading"
              value={draftPages.services.ctaHeading}
              onChange={(v) => updatePage('services', { ctaHeading: v })}
            />
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.services.ctaSubtitle}
              onChange={(v) => updatePage('services', { ctaSubtitle: v })}
            />
            <TextField
              label="Button label"
              value={draftPages.services.ctaLabel}
              onChange={(v) => updatePage('services', { ctaLabel: v })}
            />
          </SectionAccordion>
        </div>
      )}

      {/* ================================================================= */}
      {/* ABOUT PAGE                                                        */}
      {/* ================================================================= */}
      {activePage === 'about' && (
        <div className="space-y-3">
          <SectionAccordion
            id="about-hero"
            title="1. Hero Section"
            subtitle="Opening statement at the top of the About page"
            isOpen={openSection === 'about-hero'}
            onToggle={() => toggle('about-hero')}
          >
            <TextField
              label="Eyebrow"
              value={draftPages.about.heroEyebrow}
              onChange={(v) => updatePage('about', { heroEyebrow: v })}
            />
            <TextField
              label="Heading"
              value={draftPages.about.heroHeading}
              onChange={(v) => updatePage('about', { heroHeading: v })}
            />
            <AreaField
              label="Subtitle"
              rows={3}
              value={draftPages.about.heroSubtitle}
              onChange={(v) => updatePage('about', { heroSubtitle: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="about-story"
            title="2. Our Story"
            subtitle="Heading and paragraphs beside the story photo"
            isOpen={openSection === 'about-story'}
            onToggle={() => toggle('about-story')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.about.storyEyebrow}
                onChange={(v) => updatePage('about', { storyEyebrow: v })}
              />
              <TextField
                label="Heading"
                value={draftPages.about.storyHeading}
                onChange={(v) => updatePage('about', { storyHeading: v })}
              />
            </div>
            <AreaField
              label="Paragraph 1"
              rows={3}
              value={draftPages.about.storyParagraph1}
              onChange={(v) => updatePage('about', { storyParagraph1: v })}
            />
            <AreaField
              label="Paragraph 2"
              rows={3}
              value={draftPages.about.storyParagraph2}
              onChange={(v) => updatePage('about', { storyParagraph2: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="about-vision"
            title="3. Vision & Mission"
            subtitle="Side-by-side Vision and Mission cards"
            isOpen={openSection === 'about-vision'}
            onToggle={() => toggle('about-vision')}
          >
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4">
                <TextField
                  label="Vision eyebrow"
                  value={draftPages.about.visionEyebrow}
                  onChange={(v) => updatePage('about', { visionEyebrow: v })}
                />
                <TextField
                  label="Vision heading"
                  value={draftPages.about.visionHeading}
                  onChange={(v) => updatePage('about', { visionHeading: v })}
                />
                <AreaField
                  label="Vision body"
                  rows={3}
                  value={draftPages.about.visionBody}
                  onChange={(v) => updatePage('about', { visionBody: v })}
                />
              </div>

              <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4">
                <TextField
                  label="Mission eyebrow"
                  value={draftPages.about.missionEyebrow}
                  onChange={(v) => updatePage('about', { missionEyebrow: v })}
                />
                <TextField
                  label="Mission heading"
                  value={draftPages.about.missionHeading}
                  onChange={(v) => updatePage('about', { missionHeading: v })}
                />
                <AreaField
                  label="Mission body"
                  rows={3}
                  value={draftPages.about.missionBody}
                  onChange={(v) => updatePage('about', { missionBody: v })}
                />
              </div>
            </div>
          </SectionAccordion>

          <SectionAccordion
            id="about-capabilities"
            title="4. Capabilities Section Header"
            subtitle="Intro copy above the service capabilities list"
            isOpen={openSection === 'about-capabilities'}
            onToggle={() => toggle('about-capabilities')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.about.capabilitiesEyebrow}
                onChange={(v) => updatePage('about', { capabilitiesEyebrow: v })}
              />
              <TextField
                label="Heading"
                value={draftPages.about.capabilitiesHeading}
                onChange={(v) => updatePage('about', { capabilitiesHeading: v })}
              />
            </div>
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.about.capabilitiesSubtitle}
              onChange={(v) => updatePage('about', { capabilitiesSubtitle: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="about-team"
            title="5. Our Team Section Header"
            subtitle="Text above the expanding portrait accordion (swap portraits in Website Images tab)"
            isOpen={openSection === 'about-team'}
            onToggle={() => toggle('about-team')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={draftPages.about.teamEyebrow}
                onChange={(v) => updatePage('about', { teamEyebrow: v })}
              />
              <TextField
                label="Heading"
                value={draftPages.about.teamHeading}
                onChange={(v) => updatePage('about', { teamHeading: v })}
              />
            </div>
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.about.teamSubtitle}
              onChange={(v) => updatePage('about', { teamSubtitle: v })}
            />
            <TextField
              label="Bottom note"
              value={draftPages.about.teamNote}
              onChange={(v) => updatePage('about', { teamNote: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="about-cta"
            title="6. Bottom Call-to-Action"
            subtitle="Closing invitation at the bottom of the About page"
            isOpen={openSection === 'about-cta'}
            onToggle={() => toggle('about-cta')}
          >
            <TextField
              label="Heading"
              value={draftPages.about.ctaHeading}
              onChange={(v) => updatePage('about', { ctaHeading: v })}
            />
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.about.ctaSubtitle}
              onChange={(v) => updatePage('about', { ctaSubtitle: v })}
            />
            <TextField
              label="Button label"
              value={draftPages.about.ctaLabel}
              onChange={(v) => updatePage('about', { ctaLabel: v })}
            />
          </SectionAccordion>
        </div>
      )}

      {/* ================================================================= */}
      {/* CONTACT PAGE                                                      */}
      {/* ================================================================= */}
      {activePage === 'contact' && (
        <div className="space-y-3">
          <SectionAccordion
            id="contact-hero"
            title="1. Hero Section"
            subtitle="Top heading and description on the Contact page"
            isOpen={openSection === 'contact-hero'}
            onToggle={() => toggle('contact-hero')}
          >
            <TextField
              label="Eyebrow"
              value={draftPages.contact.heroEyebrow}
              onChange={(v) => updatePage('contact', { heroEyebrow: v })}
            />
            <TextField
              label="Heading"
              value={draftPages.contact.heroHeading}
              onChange={(v) => updatePage('contact', { heroHeading: v })}
            />
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.contact.heroSubtitle}
              onChange={(v) => updatePage('contact', { heroSubtitle: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="contact-details"
            title="2. Form Labels & Sidebar Copy"
            subtitle="Submit button text, privacy hint, and direct contact / social headings"
            isOpen={openSection === 'contact-details'}
            onToggle={() => toggle('contact-details')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Submit button label"
                value={draftPages.contact.submitLabel}
                onChange={(v) => updatePage('contact', { submitLabel: v })}
              />
              <TextField
                label="Privacy hint under button"
                value={draftPages.contact.privacyHint}
                onChange={(v) => updatePage('contact', { privacyHint: v })}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Direct contact heading"
                value={draftPages.contact.directTitle}
                onChange={(v) => updatePage('contact', { directTitle: v })}
              />
              <TextField
                label="Social profiles heading"
                value={draftPages.contact.socialTitle}
                onChange={(v) => updatePage('contact', { socialTitle: v })}
              />
            </div>
            <AreaField
              label="Note when no direct email/phone is set"
              rows={2}
              value={draftPages.contact.emptyDirectNote}
              onChange={(v) => updatePage('contact', { emptyDirectNote: v })}
            />
          </SectionAccordion>
        </div>
      )}

      {/* ================================================================= */}
      {/* PRIVACY PAGE                                                      */}
      {/* ================================================================= */}
      {activePage === 'privacy' && (
        <div className="space-y-3">
          <SectionAccordion
            id="privacy-hero"
            title="1. Page Header"
            subtitle="Privacy Policy title and intro subtitle"
            isOpen={openSection === 'privacy-hero'}
            onToggle={() => toggle('privacy-hero')}
          >
            <TextField
              label="Title"
              value={draftPages.privacy.title}
              onChange={(v) => updatePage('privacy', { title: v })}
            />
            <AreaField
              label="Subtitle"
              rows={2}
              value={draftPages.privacy.subtitle}
              onChange={(v) => updatePage('privacy', { subtitle: v })}
            />
          </SectionAccordion>

          <SectionAccordion
            id="privacy-sections"
            title="2. Policy Sections"
            subtitle={`${draftPages.privacy.sections.length} editable policy sections`}
            isOpen={openSection === 'privacy-sections'}
            onToggle={() => toggle('privacy-sections')}
          >
            <div className="space-y-4">
              {draftPages.privacy.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF5500]">
                      Section {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removePrivacySection(idx)}
                      className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#FF5500]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                  <TextField
                    label="Heading"
                    maxLength={160}
                    value={sec.heading}
                    onChange={(v) => updatePrivacySection(idx, { heading: v })}
                  />
                  <AreaField
                    label="Body text"
                    rows={4}
                    maxLength={2500}
                    value={sec.body}
                    onChange={(v) => updatePrivacySection(idx, { body: v })}
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addPrivacySection}
              disabled={draftPages.privacy.sections.length >= 20}
              className="btn-outline min-h-[38px] px-4 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add section
            </button>
          </SectionAccordion>
        </div>
      )}

      {/* Bottom Save Bar */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border-subtle pt-4">
        <button
          type="button"
          onClick={resetCurrentPage}
          className="btn-outline min-h-[44px] px-5 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset {activeMeta.label} to defaults
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void onSave()}
          className="btn-primary min-h-[44px] px-7"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save page content'}
        </button>
      </div>
    </div>
  );
}
