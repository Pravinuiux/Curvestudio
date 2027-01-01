import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { DEFAULT_APP_SCREENS } from '../../lib/mobileAppPageDefaults.ts';
import type { MobileAppPageContent } from '../../types/studio.ts';
import { AdminImageField } from './AdminImageField.tsx';

interface AdminAppPageEditorProps {
  value: MobileAppPageContent;
  onChange: (next: MobileAppPageContent) => void;
  onResetDefaults: () => void;
}

export function AdminAppPageEditor({
  value,
  onChange,
  onResetDefaults,
}: AdminAppPageEditorProps) {
  const update = <K extends keyof MobileAppPageContent>(
    key: K,
    nextVal: MobileAppPageContent[K],
  ) => {
    onChange({ ...value, [key]: nextVal });
  };

  return (
    <div className="space-y-8">
      {/* Intro helper bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FF5500]/40 bg-surface-primary p-4">
        <p className="max-w-lg text-xs leading-relaxed text-text-secondary">
          Customize every section and screenshot shown on this mobile app&apos;s dedicated landing
          page. Any blank optional image uses the app&apos;s default screen automatically.
        </p>
        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-default px-3 text-xs font-medium text-text-primary transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Pre-fill defaults
        </button>
      </div>

      {/* 1. Hero Section */}
      <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-5">
        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF5500]">
          01 · Hero Section
        </h3>

        <AdminImageField
          label="Hero phone screen image"
          description="Displayed inside the main smartphone frame at the top of the app page."
          value={value.hero_image_url}
          defaultValue={DEFAULT_APP_SCREENS.reminders}
          aspectClass="aspect-[9/16]"
          onChange={(url) => update('hero_image_url', url)}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="form-label text-xs">Small kicker text</label>
            <input
              type="text"
              maxLength={80}
              value={value.hero_kicker}
              onChange={(e) => update('hero_kicker', e.target.value)}
              placeholder="e.g. TrackWarranty · Mobile App"
              className="form-input mt-1 text-sm"
            />
          </div>
          <div>
            <label className="form-label text-xs">Micro note under buttons</label>
            <input
              type="text"
              maxLength={140}
              value={value.hero_note}
              onChange={(e) => update('hero_note', e.target.value)}
              placeholder="Free to download · Offline-first · Android & iOS"
              className="form-input mt-1 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="form-label text-xs">Hero headline</label>
          <input
            type="text"
            maxLength={180}
            value={value.hero_headline}
            onChange={(e) => update('hero_headline', e.target.value)}
            placeholder="Never miss a warranty again"
            className="form-input mt-1 text-sm"
          />
        </div>

        <div>
          <label className="form-label text-xs">Hero subtitle</label>
          <textarea
            rows={3}
            maxLength={600}
            value={value.hero_subtitle}
            onChange={(e) => update('hero_subtitle', e.target.value)}
            className="form-textarea mt-1 text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="form-label text-xs">Quick highlights under hero (up to 4)</label>
            <button
              type="button"
              disabled={value.highlights.length >= 4}
              onClick={() => update('highlights', [...value.highlights, ''])}
              className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" /> Add highlight
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {value.highlights.map((item, idx) => (
              <div key={idx} className="flex gap-1.5">
                <input
                  type="text"
                  maxLength={60}
                  value={item}
                  onChange={(e) =>
                    update(
                      'highlights',
                      value.highlights.map((h, i) => (i === idx ? e.target.value : h)),
                    )
                  }
                  placeholder={`Highlight ${idx + 1}`}
                  className="form-input flex-1 text-xs"
                />
                {value.highlights.length > 1 && (
                  <button
                    type="button"
                    aria-label="Remove highlight"
                    onClick={() =>
                      update(
                        'highlights',
                        value.highlights.filter((_, i) => i !== idx),
                      )
                    }
                    className="inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. How It Works Steps */}
      <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF5500]">
            02 · How It Works (Steps)
          </h3>
          <button
            type="button"
            disabled={value.steps.length >= 6}
            onClick={() =>
              update('steps', [
                ...value.steps,
                {
                  number: String(value.steps.length + 1).padStart(2, '0'),
                  title: '',
                  description: '',
                  image_url: '',
                },
              ])
            }
            className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Add step
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="form-label text-xs">Section heading</label>
            <input
              type="text"
              maxLength={140}
              value={value.steps_heading}
              onChange={(e) => update('steps_heading', e.target.value)}
              className="form-input mt-1 text-sm"
            />
          </div>
          <div>
            <label className="form-label text-xs">Section subtitle</label>
            <input
              type="text"
              maxLength={300}
              value={value.steps_subtitle}
              onChange={(e) => update('steps_subtitle', e.target.value)}
              className="form-input mt-1 text-sm"
            />
          </div>
        </div>

        <div className="space-y-4">
          {value.steps.map((step, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-xl border border-border-subtle bg-bg-primary p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#FF5500]">
                  Step {step.number || String(idx + 1).padStart(2, '0')}
                </span>
                {value.steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        'steps',
                        value.steps.filter((_, i) => i !== idx),
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#FF5500]"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div>
                  <label className="form-label text-xs">Number</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={step.number}
                    onChange={(e) =>
                      update(
                        'steps',
                        value.steps.map((s, i) =>
                          i === idx ? { ...s, number: e.target.value } : s,
                        ),
                      )
                    }
                    className="form-input mt-1 font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="form-label text-xs">Step title</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={step.title}
                    onChange={(e) =>
                      update(
                        'steps',
                        value.steps.map((s, i) =>
                          i === idx ? { ...s, title: e.target.value } : s,
                        ),
                      )
                    }
                    placeholder="e.g. Snap"
                    className="form-input mt-1 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="form-label text-xs">Step description</label>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={step.description}
                  onChange={(e) =>
                    update(
                      'steps',
                      value.steps.map((s, i) =>
                        i === idx ? { ...s, description: e.target.value } : s,
                      ),
                    )
                  }
                  className="form-textarea mt-1 text-sm"
                />
              </div>

              <AdminImageField
                label={`Step ${step.number || idx + 1} screen image (optional)`}
                value={step.image_url || ''}
                aspectClass="aspect-[9/16]"
                onChange={(url) =>
                  update(
                    'steps',
                    value.steps.map((s, i) => (i === idx ? { ...s, image_url: url } : s)),
                  )
                }
              />
            </div>
          ))}
        </div>
      </section>

      {/* 3. Feature Spotlights */}
      <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF5500]">
            03 · Feature Spotlights
          </h3>
          <button
            type="button"
            disabled={value.spotlights.length >= 6}
            onClick={() =>
              update('spotlights', [
                ...value.spotlights,
                { title: '', description: '', image_url: '', points: [''] },
              ])
            }
            className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Add spotlight
          </button>
        </div>

        <div>
          <label className="form-label text-xs">Section heading</label>
          <input
            type="text"
            maxLength={140}
            value={value.features_heading}
            onChange={(e) => update('features_heading', e.target.value)}
            className="form-input mt-1 text-sm"
          />
        </div>

        <div className="space-y-4">
          {value.spotlights.map((sp, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-xl border border-border-subtle bg-bg-primary p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#FF5500]">
                  Spotlight {String(idx + 1).padStart(2, '0')}
                </span>
                {value.spotlights.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        'spotlights',
                        value.spotlights.filter((_, i) => i !== idx),
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#FF5500]"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>

              <div>
                <label className="form-label text-xs">Feature title</label>
                <input
                  type="text"
                  maxLength={140}
                  value={sp.title}
                  onChange={(e) =>
                    update(
                      'spotlights',
                      value.spotlights.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item,
                      ),
                    )
                  }
                  className="form-input mt-1 text-sm"
                />
              </div>

              <div>
                <label className="form-label text-xs">Feature description</label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={sp.description}
                  onChange={(e) =>
                    update(
                      'spotlights',
                      value.spotlights.map((item, i) =>
                        i === idx ? { ...item, description: e.target.value } : item,
                      ),
                    )
                  }
                  className="form-textarea mt-1 text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="form-label text-xs">Bullet points</label>
                  <button
                    type="button"
                    disabled={sp.points.length >= 6}
                    onClick={() =>
                      update(
                        'spotlights',
                        value.spotlights.map((item, i) =>
                          i === idx ? { ...item, points: [...item.points, ''] } : item,
                        ),
                      )
                    }
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#FF5500] hover:underline disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3" /> Add bullet
                  </button>
                </div>
                {sp.points.map((pt, ptIdx) => (
                  <div key={ptIdx} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={180}
                      value={pt}
                      onChange={(e) =>
                        update(
                          'spotlights',
                          value.spotlights.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  points: item.points.map((p, j) =>
                                    j === ptIdx ? e.target.value : p,
                                  ),
                                }
                              : item,
                          ),
                        )
                      }
                      placeholder={`Key point ${ptIdx + 1}`}
                      className="form-input flex-1 text-xs"
                    />
                    <button
                      type="button"
                      aria-label="Remove bullet"
                      onClick={() =>
                        update(
                          'spotlights',
                          value.spotlights.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  points: item.points.filter((_, j) => j !== ptIdx),
                                }
                              : item,
                          ),
                        )
                      }
                      className="inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <AdminImageField
                label={`Spotlight ${idx + 1} app screen image`}
                value={sp.image_url || ''}
                aspectClass="aspect-[9/16]"
                onChange={(url) =>
                  update(
                    'spotlights',
                    value.spotlights.map((item, i) =>
                      i === idx ? { ...item, image_url: url } : item,
                    ),
                  )
                }
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. App Screenshots Gallery */}
      <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF5500]">
            04 · App Screenshots Gallery
          </h3>
          <button
            type="button"
            disabled={value.screenshots.length >= 8}
            onClick={() =>
              update('screenshots', [
                ...value.screenshots,
                { image_url: '', caption: '' },
              ])
            }
            className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Add screenshot
          </button>
        </div>

        <div>
          <label className="form-label text-xs">Gallery heading</label>
          <input
            type="text"
            maxLength={120}
            value={value.gallery_heading}
            onChange={(e) => update('gallery_heading', e.target.value)}
            className="form-input mt-1 text-sm"
          />
        </div>

        <div className="space-y-4">
          {value.screenshots.map((shot, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-xl border border-border-subtle bg-bg-primary p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#FF5500]">
                  Screen {String(idx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update(
                      'screenshots',
                      value.screenshots.filter((_, i) => i !== idx),
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#FF5500]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>

              <AdminImageField
                label={`Screenshot ${idx + 1}`}
                value={shot.image_url}
                aspectClass="aspect-[9/16]"
                onChange={(url) =>
                  update(
                    'screenshots',
                    value.screenshots.map((s, i) =>
                      i === idx ? { ...s, image_url: url } : s,
                    ),
                  )
                }
              />

              <div>
                <label className="form-label text-xs">Short caption</label>
                <input
                  type="text"
                  maxLength={120}
                  value={shot.caption}
                  onChange={(e) =>
                    update(
                      'screenshots',
                      value.screenshots.map((s, i) =>
                        i === idx ? { ...s, caption: e.target.value } : s,
                      ),
                    )
                  }
                  placeholder="e.g. Expiry countdowns & alerts"
                  className="form-input mt-1 text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Privacy & Promise */}
      <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-5">
        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF5500]">
          05 · Privacy &amp; Promise
        </h3>

        <div>
          <label className="form-label text-xs">Heading</label>
          <input
            type="text"
            maxLength={140}
            value={value.privacy_heading}
            onChange={(e) => update('privacy_heading', e.target.value)}
            className="form-input mt-1 text-sm"
          />
        </div>

        <div>
          <label className="form-label text-xs">Body copy</label>
          <textarea
            rows={3}
            maxLength={500}
            value={value.privacy_body}
            onChange={(e) => update('privacy_body', e.target.value)}
            className="form-textarea mt-1 text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="form-label text-xs">Trust promises</label>
            <button
              type="button"
              disabled={value.privacy_points.length >= 6}
              onClick={() => update('privacy_points', [...value.privacy_points, ''])}
              className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" /> Add promise
            </button>
          </div>
          {value.privacy_points.map((pt, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                maxLength={120}
                value={pt}
                onChange={(e) =>
                  update(
                    'privacy_points',
                    value.privacy_points.map((p, i) => (i === idx ? e.target.value : p)),
                  )
                }
                className="form-input flex-1 text-xs"
              />
              <button
                type="button"
                aria-label="Remove promise"
                onClick={() =>
                  update(
                    'privacy_points',
                    value.privacy_points.filter((_, i) => i !== idx),
                  )
                }
                className="inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 6. FAQ Items */}
      <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF5500]">
            06 · Frequently Asked Questions
          </h3>
          <button
            type="button"
            disabled={value.faqs.length >= 12}
            onClick={() =>
              update('faqs', [...value.faqs, { question: '', answer: '' }])
            }
            className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5500] hover:underline disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        </div>

        <div>
          <label className="form-label text-xs">Section heading</label>
          <input
            type="text"
            maxLength={120}
            value={value.faq_heading}
            onChange={(e) => update('faq_heading', e.target.value)}
            className="form-input mt-1 text-sm"
          />
        </div>

        <div className="space-y-3">
          {value.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border border-border-subtle bg-bg-primary p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-text-muted">Q{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    update(
                      'faqs',
                      value.faqs.filter((_, i) => i !== idx),
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#FF5500]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
              <input
                type="text"
                maxLength={220}
                value={faq.question}
                onChange={(e) =>
                  update(
                    'faqs',
                    value.faqs.map((f, i) =>
                      i === idx ? { ...f, question: e.target.value } : f,
                    ),
                  )
                }
                placeholder="Question"
                className="form-input text-sm"
              />
              <textarea
                rows={2}
                maxLength={1000}
                value={faq.answer}
                onChange={(e) =>
                  update(
                    'faqs',
                    value.faqs.map((f, i) =>
                      i === idx ? { ...f, answer: e.target.value } : f,
                    ),
                  )
                }
                placeholder="Answer"
                className="form-textarea text-sm"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 7. Closing Download CTA */}
      <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-5">
        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF5500]">
          07 · Bottom Download Banner
        </h3>
        <div>
          <label className="form-label text-xs">Banner headline</label>
          <input
            type="text"
            maxLength={140}
            value={value.cta_headline}
            onChange={(e) => update('cta_headline', e.target.value)}
            className="form-input mt-1 text-sm"
          />
        </div>
        <div>
          <label className="form-label text-xs">Banner subtitle</label>
          <textarea
            rows={2}
            maxLength={300}
            value={value.cta_subtitle}
            onChange={(e) => update('cta_subtitle', e.target.value)}
            className="form-textarea mt-1 text-sm"
          />
        </div>
      </section>
    </div>
  );
}
