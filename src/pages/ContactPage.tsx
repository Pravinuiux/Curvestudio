import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Seo } from '../components/Seo.tsx';
import { budgetRanges, servicesList, siteConfig } from '../data/siteConfig.ts';
import { useRouter } from '../lib/router.tsx';

export function ContactPage() {
  const { search } = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [serviceType, setServiceType] = useState(servicesList[0].title);
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const requestedService = params.get('service');
    if (requestedService) {
      const match = servicesList.find(
        (s) => s.title.toLowerCase() === requestedService.toLowerCase(),
      );
      if (match) setServiceType(match.title);
    }
  }, [search]);

  const validateClient = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (phone.trim() && !/^[+\d()\s-]{6,24}$/.test(phone.trim())) {
      next.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (!serviceType.trim()) {
      next.service_type = 'Please select the service required.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please describe your project (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const clientErrors = validateClient();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiry_type: 'project_enquiry',
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          business_name: businessName.trim(),
          service_type: serviceType,
          budget: budget.trim(),
          message: message.trim(),
          website_url: websiteUrl,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (data?.fields) {
          setErrors(data.fields);
        }
        setSubmitError(data?.error || 'Could not submit your enquiry. Please try again.');
        return;
      }

      setConfirmation(
        data?.message ||
          'Thank you. Your project enquiry has been saved and our team will reply soon.',
      );
      setName('');
      setEmail('');
      setPhone('');
      setBusinessName('');
      setBudget('');
      setMessage('');
      setErrors({});
    } catch {
      setSubmitError(
        'Network error while sending your enquiry. Please try again shortly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const hasDirectContact =
    Boolean(siteConfig.contact.email) || Boolean(siteConfig.contact.whatsappUrl);

  return (
    <div>
      <Seo
        title="Contact — Curve Studio"
        description="Start a project conversation with Curve Studio for branding, websites, mobile apps, social creatives, print, or book design."
        path="/contact"
      />

      <section className="border-b border-border-subtle bg-bg-secondary py-14 md:py-20">
        <div className="container-studio">
          <div className="max-w-2xl">
            <p className="eyebrow-label">Contact</p>
            <h1 className="mt-3 page-heading">Let&apos;s talk about your project</h1>
            <p className="mt-4 text-[15px] leading-relaxed text-text-secondary md:text-lg">
              Share a few details about what you need and our team will respond with next
              steps.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Enquiry Form */}
            <div className="lg:col-span-7">
              {confirmation ? (
                <div className="surface-card p-8 md:p-10">
                  <CheckCircle2 className="h-10 w-10 text-success" />
                  <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    Enquiry received
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                    {confirmation}
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="btn-secondary mt-7"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="surface-card space-y-6 p-6 md:p-8"
                >
                  {/* Honeypot field hidden from human visitors */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website-url">Website</label>
                    <input
                      id="contact-website-url"
                      name="website_url"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                    />
                  </div>

                  {submitError && (
                    <div role="alert" className="alert-error">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="form-label">
                        Full name <span className="text-error">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        aria-invalid={Boolean(errors.name)}
                        className="form-input mt-1.5"
                      />
                      {errors.name && <p className="field-error">{errors.name}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="form-label">
                        Email <span className="text-error">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        className="form-input mt-1.5"
                      />
                      {errors.email && <p className="field-error">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="form-label">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 ..."
                        aria-invalid={Boolean(errors.phone)}
                        className="form-input mt-1.5"
                      />
                      {errors.phone && <p className="field-error">{errors.phone}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-business" className="form-label">
                        Business name
                      </label>
                      <input
                        id="contact-business"
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Optional"
                        className="form-input mt-1.5"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-service" className="form-label">
                        Service required <span className="text-error">*</span>
                      </label>
                      <select
                        id="contact-service"
                        required
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        aria-invalid={Boolean(errors.service_type)}
                        className="form-select mt-1.5"
                      >
                        {servicesList.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                        <option value="Digital Product Enquiry">
                          Digital Product Enquiry
                        </option>
                        <option value="Other">Other</option>
                      </select>
                      {errors.service_type && (
                        <p className="field-error">{errors.service_type}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-budget" className="form-label">
                        Project budget{' '}
                        <span className="font-normal text-text-muted">(optional)</span>
                      </label>
                      <select
                        id="contact-budget"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="form-select mt-1.5"
                      >
                        <option value="">Select a range</option>
                        {budgetRanges.map((range) => (
                          <option key={range} value={range}>
                            {range}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="form-label">
                      Project details <span className="text-error">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your goals, timeline, and anything else that would help us understand your project."
                      aria-invalid={Boolean(errors.message)}
                      className="form-textarea mt-1.5"
                    />
                    {errors.message && <p className="field-error">{errors.message}</p>}
                  </div>

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary min-h-[48px] px-8"
                    >
                      {submitting ? 'Sending enquiry...' : 'Send project enquiry'}
                    </button>
                    <p className="text-xs text-text-muted">
                      Your enquiry is stored privately and never displayed publicly.
                    </p>
                  </div>
                </form>
              )}
            </div>

            {/* Direct contact options */}
            <aside className="space-y-6 lg:col-span-5">
              <div className="surface-card p-6 md:p-8">
                <h2 className="font-display text-lg font-semibold text-text-primary">
                  Direct contact
                </h2>
                {hasDirectContact ? (
                  <div className="mt-5 space-y-4">
                    {siteConfig.contact.email && (
                      <a
                        href={`mailto:${siteConfig.contact.email}`}
                        className="flex items-start gap-3 rounded-xl border border-border-subtle bg-bg-secondary p-4 transition-colors hover:border-border-default"
                      >
                        <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent" />
                        <div>
                          <p className="text-xs font-medium text-text-muted">Email</p>
                          <p className="mt-0.5 break-all text-sm font-medium text-text-primary">
                            {siteConfig.contact.email}
                          </p>
                        </div>
                      </a>
                    )}

                    {siteConfig.contact.whatsappUrl && (
                      <a
                        href={siteConfig.contact.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-3 rounded-xl border border-border-subtle bg-bg-secondary p-4 transition-colors hover:border-border-default"
                      >
                        <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent" />
                        <div>
                          <p className="text-xs font-medium text-text-muted">WhatsApp</p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium text-text-primary">
                            {siteConfig.contact.phone || 'Message on WhatsApp'}
                            <ArrowUpRight className="h-3.5 w-3.5 text-text-muted" />
                          </p>
                        </div>
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                    Use the project enquiry form to reach Curve Studio. Verified email and
                    WhatsApp links appear automatically once configured via{' '}
                    <code className="rounded bg-bg-secondary px-1.5 py-0.5 text-xs text-brand-accent">
                      VITE_CONTACT_EMAIL
                    </code>{' '}
                    and{' '}
                    <code className="rounded bg-bg-secondary px-1.5 py-0.5 text-xs text-brand-accent">
                      VITE_CONTACT_WHATSAPP
                    </code>
                    .
                  </p>
                )}
              </div>

              {siteConfig.social.length > 0 && (
                <div className="surface-card p-6 md:p-8">
                  <h2 className="font-display text-lg font-semibold text-text-primary">
                    Social profiles
                  </h2>
                  <ul className="mt-4 divide-y divide-border-subtle">
                    {siteConfig.social.map((item) => (
                      <li key={item.label}>
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between py-3 text-sm text-text-secondary transition-colors hover:text-brand-accent"
                        >
                          <span className="font-medium">{item.label}</span>
                          <ArrowUpRight className="h-4 w-4 text-text-muted" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
