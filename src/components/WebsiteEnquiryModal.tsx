import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type { Product } from '../types/studio.ts';

interface WebsiteEnquiryModalProps {
  product: Product;
  open: boolean;
  onClose: () => void;
}

export function WebsiteEnquiryModal({ product, open, onClose }: WebsiteEnquiryModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [message, setMessage] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setErrors({});
      setSubmitError(null);
    }
  }, [open]);

  if (!open) return null;

  const validateClient = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d()\s-]{6,24}$/.test(phone.trim())) {
      next.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (message.trim().length < 5) {
      next.message = 'Please share your requirements or questions.';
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
          enquiry_type: 'website_purchase',
          product_id: product.id,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          business_name: businessName.trim(),
          message: message.trim(),
          website_url: websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.fields) {
          setErrors(data.fields);
        }
        setSubmitError(data?.error || 'Could not submit your enquiry. Please try again.');
        return;
      }

      setConfirmation(
        data?.message ||
          `Thank you. Your purchase enquiry for ${product.name} has been saved.`,
      );
      setName('');
      setEmail('');
      setPhone('');
      setBusinessName('');
      setMessage('');
      setErrors({});
    } catch {
      setSubmitError('Network error while submitting your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setConfirmation(null);
    setErrors({});
    setSubmitError(null);
    onClose();
  };

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="website-enquiry-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="modal-panel max-h-[90vh] w-full max-w-lg overflow-y-auto">
        <div className="flex items-start justify-between border-b border-border-subtle px-6 py-5">
          <div>
            <p className="eyebrow-label">Website purchase enquiry</p>
            <h2
              id="website-enquiry-title"
              className="mt-1 font-display text-xl font-semibold tracking-tight text-text-primary"
            >
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close enquiry dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-text-muted transition-colors hover:border-border-subtle hover:bg-surface-elevated hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {confirmation ? (
            <div className="py-4 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
              <h3 className="mt-4 font-display text-xl font-semibold text-text-primary">
                Enquiry submitted
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {confirmation}
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="btn-primary mt-6"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <p className="text-sm text-text-secondary">
                This enquiry is automatically linked to{' '}
                <span className="font-medium text-text-primary">{product.name}</span>.
              </p>

              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="modal-website-url">Website</label>
                <input
                  id="modal-website-url"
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

              <div>
                <label htmlFor="we-name" className="form-label">
                  Full name <span className="text-error">*</span>
                </label>
                <input
                  id="we-name"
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="we-email" className="form-label">
                    Email <span className="text-error">*</span>
                  </label>
                  <input
                    id="we-email"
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
                  <label htmlFor="we-phone" className="form-label">
                    Phone / WhatsApp <span className="text-error">*</span>
                  </label>
                  <input
                    id="we-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    aria-invalid={Boolean(errors.phone)}
                    className="form-input mt-1.5"
                  />
                  {errors.phone && <p className="field-error">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="we-business" className="form-label">
                  Business name <span className="font-normal text-text-muted">(optional)</span>
                </label>
                <input
                  id="we-business"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Company or studio name"
                  className="form-input mt-1.5"
                />
              </div>

              <div>
                <label htmlFor="we-message" className="form-label">
                  Additional requirements <span className="text-error">*</span>
                </label>
                <textarea
                  id="we-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Let us know your timeline, customisation needs, or questions about this website."
                  aria-invalid={Boolean(errors.message)}
                  className="form-textarea mt-1.5"
                />
                {errors.message && <p className="field-error">{errors.message}</p>}
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Submitting...' : 'Submit enquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
