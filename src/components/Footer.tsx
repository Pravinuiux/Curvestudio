import { ArrowUpRight } from 'lucide-react';
import { servicesList, siteConfig } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';
import { BrandLogo } from './BrandLogo.tsx';

export function Footer() {
  const year = new Date().getFullYear();
  const hasConfiguredEmail = Boolean(siteConfig.contact.email);
  const hasConfiguredSocial = siteConfig.social.length > 0;

  return (
    <footer className="border-t border-border-subtle bg-bg-secondary">
      <div className="container-studio py-14 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" aria-label="Curve Studio home">
              <BrandLogo size="sm" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-text-muted">
              A digital creative studio and digital products platform turning ambitious ideas
              into websites, mobile apps, books, and printables.
            </p>
            <p className="mt-4 text-xs text-text-muted">{siteConfig.domain}</p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-text-primary">Navigate</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
              <li>
                <Link to="/" className="transition-colors hover:text-brand-accent">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition-colors hover:text-brand-accent">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition-colors hover:text-brand-accent">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-brand-accent">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-brand-accent">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-text-primary">Products</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
              <li>
                <Link
                  to="/products?category=websites"
                  className="transition-colors hover:text-brand-accent"
                >
                  Websites
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=mobile-apps"
                  className="transition-colors hover:text-brand-accent"
                >
                  Mobile Apps
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=books"
                  className="transition-colors hover:text-brand-accent"
                >
                  Books
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=printables"
                  className="transition-colors hover:text-brand-accent"
                >
                  Printables
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-text-primary">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
              {servicesList.slice(0, 4).map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services#${service.id}`}
                    className="transition-colors hover:text-brand-accent"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="text-brand-accent transition-colors hover:underline">
                  All services
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-text-primary">Connect</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
              {hasConfiguredEmail ? (
                <li>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="break-all transition-colors hover:text-brand-accent"
                  >
                    {siteConfig.contact.email}
                  </a>
                </li>
              ) : (
                <li className="text-xs leading-relaxed text-text-muted">
                  Use the{' '}
                  <Link to="/contact" className="text-brand-accent hover:underline">
                    contact form
                  </Link>{' '}
                  to reach the studio.
                </li>
              )}

              {siteConfig.contact.whatsappUrl && (
                <li>
                  <a
                    href={siteConfig.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-brand-accent"
                  >
                    WhatsApp
                    <ArrowUpRight className="h-3.5 w-3.5 text-text-muted" />
                  </a>
                </li>
              )}

              {hasConfiguredSocial &&
                siteConfig.social.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-brand-accent"
                    >
                      {item.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-text-muted" />
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border-subtle pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.brandName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy" className="transition-colors hover:text-text-primary">
              Privacy Policy
            </Link>
            <Link to="/contact" className="transition-colors hover:text-text-primary">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
