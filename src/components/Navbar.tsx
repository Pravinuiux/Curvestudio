import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useRouter } from '../lib/router.tsx';
import { BrandLogo } from './BrandLogo.tsx';
import { ThemeSwitcher } from './ThemeSwitcher.tsx';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Our Work', to: '/work' },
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
      <div className="container-studio flex h-16 items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <Link to="/" aria-label="Curve Studio home" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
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

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact"
            className="btn-primary hidden sm:inline-flex min-h-[38px] px-4 py-2 text-sm"
          >
            Start a project
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-default bg-surface-primary text-text-primary transition-colors hover:border-[#FF5500] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="drawer-enter border-t border-border-subtle bg-bg-primary md:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="container-studio flex flex-col py-5"
          >
            <div className="flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
              {navItems.map((item, idx) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[54px] items-center justify-between font-display text-xl font-medium tracking-[-0.02em] transition-colors ${
                      active ? 'text-[#FF5500]' : 'text-text-primary'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-text-muted tabular-nums">
                      0{idx + 1}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-4">
              <span className="text-xs text-text-muted">Appearance</span>
              <ThemeSwitcher />
            </div>

            <div className="mt-5 sm:hidden">
              <Link to="/contact" className="btn-primary w-full min-h-[46px]">
                Start a project
              </Link>
            </div>
          </nav>
        </div>
      )}

      {/* Live 2px Signal Orange scroll progress rail */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="scroll-progress-bar"
      />
    </header>
  );
}
