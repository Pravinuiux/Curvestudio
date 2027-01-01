import { ArrowLeft } from 'lucide-react';
import { Seo } from '../components/Seo.tsx';
import { Link } from '../lib/router.tsx';
import { useSiteContent } from '../lib/SiteContentContext.tsx';

export function PrivacyPage() {
  const { siteConfig, sitePages } = useSiteContent();
  const privacy = sitePages.privacy;
  const email = siteConfig.content.contactEmail;

  return (
    <div>
      <Seo
        title={`${privacy.title} — ${siteConfig.content.brandName}`}
        description={`How ${siteConfig.content.brandName} handles contact and product enquiry submissions, external platform links, and visitor privacy.`}
        path="/privacy"
      />

      <section className="section-band-tinted border-b border-border-subtle py-14 backdrop-blur-md md:py-20">
        <div className="container-studio">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-brand-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <h1 className="mt-5 page-heading text-text-primary">{privacy.title}</h1>
          <p className="mt-3 max-w-2xl text-sm text-text-secondary md:text-base">
            {privacy.subtitle}
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container-studio max-w-3xl space-y-10">
          {privacy.sections.map((section, idx) => (
            <div key={`${idx}-${section.heading}`}>
              <h2 className="font-display text-xl font-semibold text-text-primary">
                {section.heading}
              </h2>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-text-secondary">
                {section.body}
              </p>
            </div>
          ))}

          {email && (
            <div className="rounded-2xl border border-border-subtle bg-surface-primary p-5 text-sm text-text-secondary">
              Questions about your data? Reach us via the{' '}
              <Link to="/contact" className="text-brand-accent hover:underline">
                contact page
              </Link>{' '}
              or email{' '}
              <a href={`mailto:${email}`} className="text-brand-accent hover:underline">
                {email}
              </a>
              .
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
