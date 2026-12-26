import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const updateProgress = () => {
      const bar = progressRef.current;
      if (bar) {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
        bar.style.transform = `scaleX(${ratio})`;
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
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
    <header className="agency-nav sticky top-0 z-40 border-b border-border-subtle">
      <div className="container-studio flex h-16 items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand logo */}
        <Link to="/" aria-label="Curve Studio home" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8"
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

        {/* Zone 3: Theme switcher + bold CTA + mobile drawer toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden lg:flex">
            <ThemeSwitcher />
          </div>

          <Link
            to="/contact"
            className="btn-primary hidden sm:inline-flex min-h-[40px] px-5 py-2 text-sm"
          >
            Let&apos;s Talk
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-default bg-surface-primary text-text-primary transition-colors hover:border-[#EC008C] hover:text-[#EC008C] lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Bold full-width mobile & tablet navigation drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="drawer-enter border-t border-border-subtle bg-bg-primary lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="container-studio flex flex-col gap-1 py-6"
          >
            <div className="md:hidden flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
              {navItems.map((item, idx) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[56px] items-center justify-between px-1 font-display text-2xl font-bold tracking-[-0.03em] transition-colors ${
                      active
                        ? 'text-[#EC008C]'
                        : 'text-text-primary hover:text-[#EC008C]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs font-medium text-text-muted tabular-nums">
                      0{idx + 1}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 pt-2 md:mt-0 md:pt-1">
              <p className="mb-2 px-1 font-mono text-[11px] font-medium text-text-muted">
                Appearance
              </p>
              <ThemeSwitcher showLabels />
            </div>

            <div className="mt-5 sm:hidden">
              <Link to="/contact" className="btn-primary w-full justify-center min-h-[48px]">
                Let&apos;s Talk
              </Link>
            </div>
          </nav>
        </div>
      )}

      {/* Tri-tone scroll progress rail */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="scroll-progress-bar"
      />
    </header>
  );
}
