import { ArrowLeft } from 'lucide-react';
import { OrbitalPattern } from '../components/OrbitalPattern.tsx';
import { Seo } from '../components/Seo.tsx';
import { siteConfig } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';

export function PrivacyPage() {
  return (
    <div>
      <Seo
        title="Privacy Policy — Curve Studio"
        description="How Curve Studio handles contact and product enquiry submissions, external platform links, and visitor privacy."
        path="/privacy"
      />

      <section className="section-band-atmosphere relative overflow-hidden border-b border-border-subtle py-14 md:py-20">
        <div aria-hidden="true" className="band-grid-surface pointer-events-none absolute inset-0" />
        <OrbitalPattern variant="band" />
        <div className="container-studio relative">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-brand-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <h1 className="mt-5 page-heading">Privacy Policy</h1>
          <p className="mt-3 max-w-2xl text-sm text-text-secondary md:text-base">
            Overview of how {siteConfig.brandName} ({siteConfig.domain}) collects and
            protects enquiry information.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container-studio max-w-3xl space-y-10">
          <div>
            <h2 className="font-display text-xl font-semibold text-text-primary">
              1. Information you submit
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              When you submit a website purchase enquiry or a general project enquiry, we
              collect the details you enter—such as your full name, email address, phone or
              WhatsApp number, business name (if provided), selected service or website
              product, and any project details you choose to share.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold text-text-primary">
              2. How enquiries are stored and protected
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              Enquiry records are stored privately on the server and are never exposed
              publicly or accessible to other visitors. We use validation checks, honeypot
              spam filtering, and rate limiting to reduce automated abuse.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold text-text-primary">
              3. External platforms
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              Curve Studio does not process internal card payments. Digital editions,
              printables, physical books, and mobile applications link to external platforms
              such as Creatly, Amazon, Google Play, or the Apple App Store. Purchases and
              downloads made on those sites are governed by their respective privacy
              policies.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold text-text-primary">
              4. Contact regarding your data
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              To request deletion or updates to a previous enquiry, please contact Curve
              Studio via the{' '}
              <Link to="/contact" className="text-brand-accent hover:underline">
                contact page
              </Link>
              {siteConfig.contact.email ? (
                <>
                  {' '}
                  or email{' '}
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="text-brand-accent hover:underline"
                  >
                    {siteConfig.contact.email}
                  </a>
                </>
              ) : null}
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
