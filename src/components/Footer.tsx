import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../lib/AuthContext.tsx';
import { Link } from '../lib/router.tsx';
import { useSiteContent } from '../lib/SiteContentContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';
import { ThemeSwitcher } from './ThemeSwitcher.tsx';

export function Footer() {
  const year = new Date().getFullYear();
  const { isOwner } = useAuth();
  const { siteConfig, sitePages } = useSiteContent();
  const content = siteConfig.content;
  const servicesList = sitePages.services.services;
  const socialLinks = [
    { label: 'Instagram', href: content.instagramUrl },
    { label: 'LinkedIn', href: content.linkedinUrl },
    { label: 'X', href: content.xUrl },
  ].filter((item) => Boolean(item.href && /^https?:\/\//i.test(item.href)));

  const hasConfiguredEmail = Boolean(content.contactEmail);
  const hasConfiguredSocial = socialLinks.length > 0;

  return (
    <footer className="border-t border-border-subtle bg-bg-secondary">
      <div className="container-studio py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 border-b border-border-subtle pb-14 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-5">
            <Link to="/" aria-label={`${content.brandName} home`} className="inline-flex">
              <BrandLogo />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-text-secondary">
              {content.tagline}
            </p>
            <div className="mt-6">
              <Link to="/contact" className="btn-primary">
                Start a project
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-display text-xs font-semibold text-text-primary">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
                <li>
                  <Link to="/" className="transition-colors hover:text-text-primary">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/products" className="transition-colors hover:text-text-primary">
                    Products
                  </Link>
                </li>
                <li>
                  <Link to="/work" className="transition-colors hover:text-text-primary">
                    Our Work
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="transition-colors hover:text-text-primary">
                    Services
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="transition-colors hover:text-text-primary">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition-colors hover:text-text-primary">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-semibold text-text-primary">
                Services
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
                {servicesList.slice(0, 4).map((service) => (
                  <li key={service.id}>
                    <Link
                      to={`/services#${service.id}`}
                      className="transition-colors hover:text-text-primary"
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/services"
                    className="text-brand-accent transition-colors hover:underline"
                  >
                    All services
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-display text-xs font-semibold text-text-primary">
                Connect
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
                {hasConfiguredEmail ? (
                  <li>
                    <a
                      href={`mailto:${content.contactEmail}`}
                      className="break-all transition-colors hover:text-text-primary"
                    >
                      {content.contactEmail}
                    </a>
                  </li>
                ) : (
                  <li className="text-xs leading-relaxed text-text-muted">
                    Send enquiries anytime through the{' '}
                    <Link to="/contact" className="text-brand-accent hover:underline">
                      contact page
                    </Link>
                    .
                  </li>
                )}

                {content.whatsappUrl && (
                  <li>
                    <a
                      href={content.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-text-primary"
                    >
                      WhatsApp
                      <ArrowUpRight className="h-3.5 w-3.5 text-text-muted" />
                    </a>
                  </li>
                )}

                {hasConfiguredSocial &&
                  socialLinks.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 transition-colors hover:text-text-primary"
                      >
                        {item.label}
                        <ArrowUpRight className="h-3.5 w-3.5 text-text-muted" />
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Appearance Row */}
        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-text-muted">
            <p>
              © {year} {content.brandName}. All rights reserved.
            </p>
            <Link to="/privacy" className="transition-colors hover:text-text-primary">
              Privacy Policy
            </Link>
            <span>{content.domain}</span>
            {isOwner && (
              <Link
                to="/admin"
                className="font-mono font-semibold text-[#FF5500] transition-opacity hover:opacity-80"
              >
                Admin
              </Link>
            )}
          </div>

          <ThemeSwitcher />
        </div>
      </div>
    </footer>
  );
}
