import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  formatPrice,
  isSafeExternalUrl,
} from '../data/sampleProducts.ts';
import { mergeAppPageContent } from '../lib/mobileAppPageDefaults.ts';
import { buildProductThemeStyle } from '../lib/productTheme.ts';
import { Link } from '../lib/router.tsx';
import type { Product } from '../types/studio.ts';
import { ProductCard } from './ProductCard.tsx';
import { SafeImage } from './SafeImage.tsx';

interface MobileAppLandingPageProps {
  product: Product;
  related: Product[];
}

function isSafeAppDownloadUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (/^\/uploads\/apps\/[a-zA-Z0-9_-]{8,100}\.(apk|ipa)$/i.test(trimmed)) return true;
  return isSafeExternalUrl(trimmed);
}

function PhoneFrame({
  src,
  alt,
  fallbackLabel,
  className = '',
  onClick,
}: {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
  onClick?: () => void;
}) {
  const inner = (
    <div
      className={`relative mx-auto w-full max-w-[300px] overflow-hidden rounded-[40px] border-[8px] border-[#000000] bg-[#000000] shadow-[0_32px_72px_-24px_rgba(0,0,0,0.45)] dark:border-[#FFFFFF]/20 ${className}`}
    >
      {/* Subtle top speaker / sensor notch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-[#000000]"
      />
      <div className="relative aspect-[9/19] w-full overflow-hidden rounded-[31px] bg-surface-primary">
        <SafeImage
          src={src}
          alt={alt}
          fallbackLabel={fallbackLabel}
          className="h-full w-full object-cover object-top"
        />
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Zoom screenshot: ${alt}`}
        className="group block w-full cursor-zoom-in transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--page-accent,#FF5500)] focus-visible:ring-offset-4"
      >
        {inner}
      </button>
    );
  }
  return inner;
}

export function MobileAppLandingPage({ product, related }: MobileAppLandingPageProps) {
  const content = useMemo(() => mergeAppPageContent(product.app_page, product), [product]);
  const themeStyle = useMemo(() => buildProductThemeStyle(product.page_theme), [product.page_theme]);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const safeLinks = product.links.filter((l) => l.is_active && isSafeExternalUrl(l.url));
  const safeAppDownloadLinks = product.links.filter(
    (l) => l.is_active && isSafeAppDownloadUrl(l.url),
  );

  const androidLink = safeLinks.find((l) => l.action_type === 'android_download');
  const iosLink = safeLinks.find((l) => l.action_type === 'ios_download');
  const apkLink = safeAppDownloadLinks.find((l) => l.action_type === 'apk_download');
  const ipaLink = safeAppDownloadLinks.find((l) => l.action_type === 'ipa_download');

  const hasAndroidPlay = product.android_status === 'available' && Boolean(androidLink);
  const hasIosStore = product.ios_status === 'available' && Boolean(iosLink);
  const hasAnyDownload = hasAndroidPlay || hasIosStore || Boolean(apkLink) || Boolean(ipaLink);
  const priceLabel = formatPrice(product.price, product.currency);

  const stepLightbox = useCallback(
    (delta: -1 | 1) => {
      setLightboxIdx((prev) => {
        if (prev === null || content.screenshots.length === 0) return null;
        return (prev + delta + content.screenshots.length) % content.screenshots.length;
      });
    },
    [content.screenshots.length],
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, stepLightbox]);

  const renderDownloadButtons = (align: 'left' | 'center' = 'left', onDark = false) => {
    const alignClass = align === 'center' ? 'justify-center' : 'justify-start';
    const secondaryBtn = onDark ? 'btn-outline-light' : 'btn-outline';

    return (
      <div className={`flex flex-wrap items-center gap-3 ${alignClass}`}>
        {hasAndroidPlay && androidLink && (
          <a
            href={androidLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary min-h-[48px] px-6"
          >
            <Smartphone className="h-4 w-4" />
            {androidLink.label || 'Get it on Google Play'}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        )}

        {apkLink && (
          <a
            href={apkLink.url}
            download
            {...(apkLink.url.startsWith('/uploads/apps/')
              ? {}
              : { target: '_blank', rel: 'noopener noreferrer' })}
            className={`${hasAndroidPlay ? secondaryBtn : 'btn-primary'} min-h-[48px] px-6`}
          >
            <Download className="h-4 w-4" />
            {apkLink.label || 'Download Android (APK)'}
          </a>
        )}

        {hasIosStore && iosLink && (
          <a
            href={iosLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${secondaryBtn} min-h-[48px] px-6`}
          >
            <Smartphone className="h-4 w-4" />
            {iosLink.label || 'Download on App Store'}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        )}

        {ipaLink && (
          <a
            href={ipaLink.url}
            download
            {...(ipaLink.url.startsWith('/uploads/apps/')
              ? {}
              : { target: '_blank', rel: 'noopener noreferrer' })}
            className={`${!hasAndroidPlay && !apkLink && !hasIosStore ? 'btn-primary' : secondaryBtn} min-h-[48px] px-6`}
          >
            <Download className="h-4 w-4" />
            {ipaLink.label || 'Download iOS (IPA)'}
          </a>
        )}

        {!hasAnyDownload && (
          <Link
            to="/contact"
            className="btn-primary min-h-[48px] px-6"
          >
            Notify me at launch
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    );
  };

  const activeScreenshot =
    lightboxIdx !== null ? content.screenshots[lightboxIdx] || null : null;

  return (
    <div className="product-themed-page bg-bg-primary text-text-primary" style={themeStyle}>
      {/* ================================================================= */}
      {/* 1. HERO — SPLIT APP SHOWCASE WITH REALISTIC PHONE MOCKUP          */}
      {/* ================================================================= */}
      <section className="orionix-hero-stage relative pb-16 pt-10 md:pb-24 md:pt-14">
        <div aria-hidden="true" className="orionix-glow-backdrop" />
        <div aria-hidden="true" className="orionix-grid-backdrop opacity-50" />

        <div className="container-studio relative z-10">
          <Link
            to="/products?category=mobile-apps"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-[var(--page-accent,#FF5500)]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Mobile Apps
          </Link>

          <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy & Direct Download Actions */}
            <div className="lg:col-span-7">
              <p className="eyebrow-label">{content.hero_kicker}</p>

              <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.35rem,5.2vw,4.35rem)] font-semibold leading-[1.03] tracking-[-0.042em] text-text-primary">
                {content.hero_headline}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-text-secondary md:text-[17px]">
                {content.hero_subtitle}
              </p>

              <div className="mt-8">{renderDownloadButtons('left')}</div>

              {/* Clean unboxed platform & availability caption */}
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
                <span>{content.hero_note}</span>
                {priceLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-text-primary tabular-nums">
                      {priceLabel}
                    </span>
                  </>
                )}
              </div>

              {!hasAnyDownload && (
                <p className="mt-3 text-xs text-text-muted">
                  Android:{' '}
                  {product.android_status === 'unavailable' ? 'Unavailable' : 'Coming soon'}
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  iOS: {product.ios_status === 'unavailable' ? 'Unavailable' : 'Coming soon'}
                </p>
              )}

              {product.availability_note && (
                <p className="mt-4 max-w-lg text-xs leading-relaxed text-text-muted">
                  {product.availability_note}
                </p>
              )}
            </div>

            {/* Right Dominant Smartphone Mockup */}
            <div className="relative flex justify-center lg:col-span-5 lg:justify-end">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-8 -z-10 rounded-full blur-2xl"
                  style={{
                    background:
                      'radial-gradient(circle, var(--page-accent-glow, rgba(255,85,0,0.22)) 0%, transparent 70%)',
                  }}
                />
                <PhoneFrame
                  src={content.hero_image_url}
                  alt={`${product.name} app screen preview`}
                  fallbackLabel={product.name}
                  className="rotate-[1.5deg] transition-transform duration-500 ease-out hover:rotate-0"
                />
              </div>
            </div>
          </div>

          {/* Quiet horizontal highlights bar */}
          {content.highlights.length > 0 && (
            <div className="mt-14 grid grid-cols-1 gap-4 border-t border-border-subtle pt-8 sm:grid-cols-3 md:mt-20">
              {content.highlights.map((item, idx) => (
                <div key={`${item}-${idx}`} className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-[var(--page-accent,#FF5500)] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display text-sm font-medium text-text-primary md:text-[15px]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. HOW IT WORKS — 3-STEP FLOW (SNAP / REMIND / CLAIM STYLE)       */}
      {/* ================================================================= */}
      {content.steps.length > 0 && (
        <section className="section-band-tinted py-16 md:py-24">
          <div className="container-studio">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow-label">How It Works</p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,4vw,3.15rem)] font-semibold leading-[1.06] tracking-[-0.036em] text-text-primary">
                {content.steps_heading}
              </h2>
              {content.steps_subtitle && (
                <p className="mt-3 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                  {content.steps_subtitle}
                </p>
              )}
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
              {content.steps.map((step, idx) => (
                <article
                  key={`${step.number}-${idx}`}
                  className="flex flex-col rounded-[24px] border border-border-subtle bg-surface-primary p-6 transition-colors duration-200 hover:border-[var(--page-accent-border,rgba(255,85,0,0.6))] md:p-7"
                >
                  <span className="font-mono text-xs font-semibold text-[var(--page-accent,#FF5500)] tabular-nums">
                    {step.number || String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-text-secondary">
                    {step.description}
                  </p>

                  {step.image_url && (
                    <div className="mt-6 overflow-hidden rounded-[20px] border border-border-subtle bg-bg-secondary p-3 pb-0">
                      <div className="mx-auto max-w-[190px] overflow-hidden rounded-t-[20px] border-x-[4px] border-t-[4px] border-[#000000] dark:border-[#FFFFFF]/20">
                        <SafeImage
                          src={step.image_url}
                          alt={`${step.title} preview screen`}
                          fallbackLabel={step.title}
                          className="aspect-[9/14] w-full object-cover object-top"
                        />
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 3. ALTERNATING FEATURE SPOTLIGHTS WITH PHONE MOCKUPS              */}
      {/* ================================================================= */}
      {content.spotlights.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="container-studio">
            <div className="max-w-2xl">
              <p className="eyebrow-label">Key Features</p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,4vw,3.15rem)] font-semibold leading-[1.06] tracking-[-0.036em] text-text-primary">
                {content.features_heading}
              </h2>
            </div>

            <div className="mt-14 space-y-20 md:mt-20 md:space-y-28">
              {content.spotlights.map((spotlight, idx) => {
                const reverseOnDesktop = idx % 2 === 1;
                const displayImg = spotlight.image_url || content.hero_image_url;

                return (
                  <div
                    key={`${spotlight.title}-${idx}`}
                    className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
                  >
                    <div
                      className={`lg:col-span-6 ${reverseOnDesktop ? 'lg:order-2' : 'lg:order-1'}`}
                    >
                      <span className="font-mono text-xs font-semibold text-[var(--page-accent,#FF5500)] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-3 font-display text-[clamp(1.65rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.032em] text-text-primary">
                        {spotlight.title}
                      </h3>
                      <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-text-secondary md:text-base">
                        {spotlight.description}
                      </p>

                      {spotlight.points.length > 0 && (
                        <ul className="mt-6 space-y-3 border-t border-border-subtle pt-6">
                          {spotlight.points.map((point) => (
                            <li
                              key={point}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-text-primary"
                            >
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--page-accent,#FF5500)]" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div
                      className={`flex justify-center lg:col-span-6 ${
                        reverseOnDesktop ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <div className="relative flex w-full items-center justify-center rounded-[28px] border border-border-subtle bg-bg-secondary px-6 py-10 md:py-14">
                        <PhoneFrame
                          src={displayImg}
                          alt={`${spotlight.title} app screen`}
                          fallbackLabel={spotlight.title}
                          className="max-w-[260px]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 4. APP SCREENSHOTS GALLERY WITH LIGHTBOX ZOOM                     */}
      {/* ================================================================= */}
      {content.screenshots.length > 0 && (
        <section className="section-band-tinted py-16 md:py-24">
          <div className="container-studio">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow-label">Screens</p>
                <h2 className="mt-2 font-display text-[clamp(1.85rem,3.6vw,2.85rem)] font-semibold leading-[1.08] tracking-[-0.036em] text-text-primary">
                  {content.gallery_heading}
                </h2>
              </div>
              <p className="text-xs text-text-muted">Tap any screen to zoom</p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {content.screenshots.map((shot, idx) => (
                <figure key={`${shot.image_url}-${idx}`} className="flex flex-col items-center">
                  <PhoneFrame
                    src={shot.image_url}
                    alt={shot.caption || `${product.name} screenshot ${idx + 1}`}
                    fallbackLabel={product.name}
                    className="max-w-[260px]"
                    onClick={() => setLightboxIdx(idx)}
                  />
                  {shot.caption && (
                    <figcaption className="mt-4 text-center text-sm text-text-secondary">
                      {shot.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 5. PRIVACY PROMISE & APP SPECIFICATIONS                           */}
      {/* ================================================================= */}
      <section className="py-16 md:py-24">
        <div className="container-studio">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="rounded-[24px] border border-border-subtle bg-surface-primary p-7 md:p-10 lg:col-span-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--page-accent-soft,rgba(255,85,0,0.12))] text-[var(--page-accent,#FF5500)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-display text-[clamp(1.7rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.032em] text-text-primary">
                {content.privacy_heading}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary md:text-[15px]">
                {content.privacy_body}
              </p>

              {content.privacy_points.length > 0 && (
                <ul className="mt-6 space-y-3 border-t border-border-subtle pt-6">
                  {content.privacy_points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm font-medium text-text-primary"
                    >
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--page-accent,#FF5500)]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-[24px] border border-border-subtle bg-surface-primary p-7 md:p-8 lg:col-span-5">
              <p className="eyebrow-label">App Details</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-text-primary">
                {product.name}
              </h3>

              <dl className="mt-6 divide-y divide-border-subtle text-sm">
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-text-muted">Price</dt>
                  <dd className="text-right font-medium text-text-primary tabular-nums">
                    {priceLabel}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-text-muted">Android</dt>
                  <dd className="text-right font-medium text-text-primary">
                    {hasAndroidPlay
                      ? 'Google Play'
                      : apkLink
                        ? 'Direct APK'
                        : product.android_status === 'unavailable'
                          ? 'Unavailable'
                          : 'Coming soon'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-text-muted">iOS</dt>
                  <dd className="text-right font-medium text-text-primary">
                    {hasIosStore
                      ? 'App Store'
                      : ipaLink
                        ? 'Direct IPA'
                        : product.ios_status === 'unavailable'
                          ? 'Unavailable'
                          : 'Coming soon'}
                  </dd>
                </div>
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-start justify-between gap-4 py-3"
                  >
                    <dt className="text-text-muted">{spec.label}</dt>
                    <dd className="text-right font-medium text-text-primary">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. FAQ ACCORDION                                                  */}
      {/* ================================================================= */}
      {content.faqs.length > 0 && (
        <section className="border-t border-border-subtle py-16 md:py-24">
          <div className="container-studio max-w-4xl">
            <div className="text-center">
              <p className="eyebrow-label">FAQ</p>
              <h2 className="mt-2 font-display text-[clamp(1.85rem,3.6vw,2.85rem)] font-semibold tracking-[-0.036em] text-text-primary">
                {content.faq_heading}
              </h2>
            </div>

            <div className="mt-12 divide-y divide-border-subtle border-y border-border-subtle">
              {content.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={`${faq.question}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[var(--page-accent,#FF5500)]"
                    >
                      <span className="font-display text-base font-semibold text-text-primary md:text-lg">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[var(--page-accent,#FF5500)] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div className="accordion-grid" data-open={isOpen ? 'true' : 'false'}>
                      <div className="accordion-inner">
                        <p className="pb-6 pr-8 text-sm leading-relaxed text-text-secondary md:text-[15px]">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 7. CLOSING DOWNLOAD CTA PANEL                                     */}
      {/* ================================================================= */}
      <section className="pb-20 pt-4 md:pb-28">
        <div className="container-studio">
          <div className="orionix-cta-panel px-6 py-14 text-center sm:px-12 md:py-20">
            <h2 className="mx-auto max-w-2xl font-display text-[clamp(1.9rem,4vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.036em] text-[#FFFFFF]">
              {content.cta_headline}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#FFFFFF]/75 md:text-[15px]">
              {content.cta_subtitle}
            </p>
            <div className="mt-8">{renderDownloadButtons('center', true)}</div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 8. RELATED APPS                                                   */}
      {/* ================================================================= */}
      {related.length > 0 && (
        <section className="border-t border-border-subtle py-16 md:py-20">
          <div className="container-studio">
            <h2 className="section-heading">More mobile apps</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Screenshot Zoom Lightbox (portaled cleanly above everything) */}
      {activeScreenshot &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeScreenshot.caption || `${product.name} screenshot`}
            className="product-themed-page modal-backdrop fixed inset-0 z-[999] flex items-center justify-center p-4 backdrop-blur-sm"
            style={themeStyle}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIdx(null);
            }}
          >
            <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col items-center">
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close screenshot preview"
                className="absolute -right-2 -top-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#000000] text-[#FFFFFF] shadow-lg transition-colors hover:bg-[var(--page-accent,#FF5500)] hover:text-[var(--page-on-accent,#000000)]"
              >
                <X className="h-5 w-5" />
              </button>

              <PhoneFrame
                src={activeScreenshot.image_url}
                alt={activeScreenshot.caption || product.name}
                fallbackLabel={product.name}
                className="max-w-[330px]"
              />

              {activeScreenshot.caption && (
                <p className="mt-4 text-center text-sm font-medium text-[#FFFFFF]">
                  {activeScreenshot.caption}
                </p>
              )}

              {content.screenshots.length > 1 && (
                <div className="mt-4 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous screenshot"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#000000]/80 text-[#FFFFFF] transition-colors hover:bg-[var(--page-accent,#FF5500)] hover:text-[var(--page-on-accent,#000000)]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-xs text-[#FFFFFF]/80 tabular-nums">
                    {(lightboxIdx ?? 0) + 1} / {content.screenshots.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next screenshot"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#000000]/80 text-[#FFFFFF] transition-colors hover:bg-[var(--page-accent,#FF5500)] hover:text-[var(--page-on-accent,#000000)]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
