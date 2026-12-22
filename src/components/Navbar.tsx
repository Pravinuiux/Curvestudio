import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useRouter } from '../lib/router.tsx';
import { BrandLogo } from './BrandLogo.tsx';
import { ThemeSwitcher } from './ThemeSwitcher.tsx';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { pathname } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <header className="glass-nav sticky top-0 z-40 border-b border-border-subtle">
      <div className="container-studio flex h-16 items-center justify-between gap-4 lg:gap-8">
        {/* Brand logo */}
        <Link to="/" aria-label="Curve Studio home" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Primary navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7"
        >
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`nav-link ${active ? 'nav-link-active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions: Theme switcher + CTA + Mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden lg:flex">
            <ThemeSwitcher />
          </div>

          <Link
            to="/contact"
            className="btn-primary hidden sm:inline-flex text-sm px-5 py-2 min-h-[40px]"
          >
            Let&apos;s Talk
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface-primary text-text-primary transition-colors hover:border-border-default hover:bg-surface-elevated lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile & tablet drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="drawer-enter border-t border-border-subtle bg-bg-secondary lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="container-studio flex flex-col gap-1 py-4"
          >
            <div className="md:hidden flex flex-col gap-1">
              {navItems.map((item) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center rounded-xl px-4 text-base font-medium transition-colors ${
                      active
                        ? 'bg-surface-elevated text-brand-accent'
                        : 'text-text-secondary hover:bg-surface-primary hover:text-text-primary'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-2 pt-3 md:mt-0 md:pt-1 md:border-t-0 border-t border-border-subtle">
              <p className="mb-2 px-1 text-xs font-medium text-text-muted">Appearance</p>
              <ThemeSwitcher showLabels />
            </div>

            <div className="mt-3 border-t border-border-subtle pt-3 sm:hidden">
              <Link to="/contact" className="btn-primary w-full justify-center">
                Let&apos;s Talk
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
