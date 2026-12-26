import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from '../lib/router.tsx';

const manifestoWords =
  'We turn bold ideas into digital products, visual identities, mobile apps, and books built to stand out—never blend in.'.split(
    ' ',
  );

/**
 * Full-bleed Huge Magenta manifesto section with scroll-scrubbed word illumination.
 * Updates DOM opacity directly inside requestAnimationFrame for 60fps zero-re-render scrolling.
 */
export function ScrollManifesto() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordsRef = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === 'undefined') return;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      wordsRef.current.forEach((node) => {
        if (node) {
          node.style.opacity = '1';
          node.style.transform = 'translateY(0)';
        }
      });
      return;
    }

    let rafId = 0;

    const update = () => {
      const host = sectionRef.current;
      if (host) {
        const rect = host.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.9;
        const end = vh * 0.16;
        const progress = Math.min(Math.max((start - rect.top) / (start - end + rect.height * 0.35), 0), 1);

        const total = manifestoWords.length;
        wordsRef.current.forEach((node, idx) => {
          if (!node) return;
          const threshold = idx / total;
          const local = Math.min(Math.max((progress - threshold * 0.85) / 0.18, 0), 1);
          node.style.opacity = (0.24 + local * 0.76).toFixed(3);
          node.style.transform = `translateY(${((1 - local) * 10).toFixed(1)}px)`;
        });
      }
      rafId = 0;
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="chapter-magenta relative overflow-hidden py-24 md:py-36"
    >
      <div className="container-studio">
        <div className="flex flex-col gap-10 lg:gap-14">
          <p className="font-mono text-xs font-medium tracking-[0.06em] text-[#0A0A0B]/80">
            Curve Studio manifesto
          </p>

          <h2 className="display-statement max-w-5xl text-[#0A0A0B]">
            {manifestoWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                ref={(el) => {
                  wordsRef.current[idx] = el;
                }}
                className="manifesto-word mr-[0.26em]"
                style={{ opacity: 0.24, transform: 'translateY(10px)' }}
              >
                {word}
              </span>
            ))}
          </h2>

          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-black/20 pt-8">
            <p className="max-w-lg text-base font-medium leading-relaxed text-[#0A0A0B]/85 md:text-lg">
              Two creative engines under one roof: bespoke studio work for ambitious brands
              and ready-made digital products built in-house.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/services" className="btn-ink">
                Explore services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products" className="btn-outline border-black/45 text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white">
                Browse products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
