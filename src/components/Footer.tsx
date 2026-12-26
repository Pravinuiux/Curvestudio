import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { servicesList, siteConfig } from '../data/siteConfig.ts';
import { Link } from '../lib/router.tsx';
import { BrandLogo } from './BrandLogo.tsx';

export function Footer() {
  const year = new Date().getFullYear();
  const hasConfiguredEmail = Boolean(siteConfig.contact.email);
  const hasConfiguredSocial = siteConfig.social.length > 0;

  return (
    <footer className="chapter-black border-t border-white/12">
      <div className="container-studio py-16 md:py-22">
        {/* Bold closing brand statement */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/12 pb-12 lg:flex-row lg:items-end">
          <div>
            <Link to="/" aria-label="Curve Studio home" className="inline-flex">
              <span className="inline-flex items-center gap-3">
                <img
                  src="/assets/aistudio/Cromatic_Curve_Posters-03_d2194a77.png"
                  alt="Curve Studio logo"
                  width={36}
                  height={36}
                  decoding="async"
                  className="h-9 w-9 shrink-0 rounded-full object-contain ring-1 ring-white/20"
                />
                <span className="font-mono text-xs font-medium tracking-[0.06em] text-[#C8C8D0]">
                  {siteConfig.domain}
                </span>
              </span>
            </Link>
            <p className="mt-5 font-display text-[clamp(2.5rem,7vw,6rem)] font-bold leading-[0.9] tracking-[-0.045em] text-[#F7F6F2]">
              Curve Studio<span className="text-[#EC008C]">.</span>
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            <p className="max-w-sm text-sm leading-relaxed text-[#C8C8D0] lg:text-right">
              Digital creative studio and digital products platform turning ambitious ideas
              into websites, mobile apps, books, and printables.
            </p>
            <Link to="/contact" className="btn-volt">
              Start a project
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Structured sitemap columns */}
        <div className="mt-12 grid grid-cols-2 gap-10 md:grid-cols-4">
          <div>
            <h3 className="font-mono text-xs font-medium text-[#CCFF00]">Navigate</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C8C8D0]">
              <li>
                <Link to="/" className="transition-colors hover:text-[#EC008C]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition-colors hover:text-[#EC008C]">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition-colors hover:text-[#EC008C]">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-[#EC008C]">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-[#EC008C]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-medium text-[#CCFF00]">Products</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C8C8D0]">
              <li>
                <Link
                  to="/products?category=websites"
                  className="transition-colors hover:text-[#EC008C]"
                >
                  Websites
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=mobile-apps"
                  className="transition-colors hover:text-[#EC008C]"
                >
                  Mobile Apps
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=books"
                  className="transition-colors hover:text-[#EC008C]"
                >
                  Books
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=printables"
                  className="transition-colors hover:text-[#EC008C]"
                >
                  Printables
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-medium text-[#CCFF00]">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C8C8D0]">
              {servicesList.slice(0, 4).map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services#${service.id}`}
                    className="transition-colors hover:text-[#EC008C]"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="text-[#FF4DB4] transition-colors hover:underline">
                  All services
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-medium text-[#CCFF00]">Connect</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C8C8D0]">
              {hasConfiguredEmail ? (
                <li>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="break-all transition-colors hover:text-[#EC008C]"
                  >
                    {siteConfig.contact.email}
                  </a>
                </li>
              ) : (
                <li className="text-xs leading-relaxed text-[#A3A3B0]">
                  Reach the studio anytime through the{' '}
                  <Link to="/contact" className="text-[#FF4DB4] hover:underline">
                    contact form
                  </Link>
                  .
                </li>
              )}

              {siteConfig.contact.whatsappUrl && (
                <li>
                  <a
                    href={siteConfig.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#EC008C]"
                  >
                    WhatsApp
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#92929E]" />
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
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#EC008C]"
                    >
                      {item.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#92929E]" />
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/12 pt-6 text-xs text-[#92929E] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex">
              <BrandLogo size="sm" showWordmark={false} />
            </span>
            <p>
              © {year} {siteConfig.brandName}. All rights reserved.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/contact" className="transition-colors hover:text-white">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
