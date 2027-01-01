import type { CSSProperties } from 'react';
import type { ProductPageTheme } from '../types/studio.ts';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export interface ProductThemePreset {
  id: string;
  name: string;
  accent: string;
  on_accent: string;
  background?: string;
  surface?: string;
}

export const PRODUCT_THEME_PRESETS: ProductThemePreset[] = [
  { id: 'studio', name: 'Studio Orange', accent: '#FF5500', on_accent: '#000000' },
  { id: 'ocean', name: 'Ocean Blue', accent: '#2563EB', on_accent: '#FFFFFF' },
  { id: 'emerald', name: 'Emerald Green', accent: '#10B981', on_accent: '#000000' },
  { id: 'indigo', name: 'Royal Indigo', accent: '#6366F1', on_accent: '#FFFFFF' },
  { id: 'teal', name: 'Deep Teal', accent: '#0D9488', on_accent: '#FFFFFF' },
  { id: 'rose', name: 'Crimson Rose', accent: '#E11D48', on_accent: '#FFFFFF' },
  { id: 'amber', name: 'Warm Amber', accent: '#D97706', on_accent: '#000000' },
  { id: 'slate-dark', name: 'Midnight Blue', accent: '#38BDF8', on_accent: '#000000', background: '#0B1220', surface: '#111B2E' },
  { id: 'mint-light', name: 'Fresh Mint', accent: '#059669', on_accent: '#FFFFFF', background: '#F3FAF7', surface: '#FFFFFF' },
];

export function isValidHexColor(val: unknown): val is string {
  return typeof val === 'string' && HEX_COLOR_RE.test(val.trim());
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  if (!isValidHexColor(hex)) return null;
  const clean = hex.trim().slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(255, 85, 0, ${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

/** Picks crisp pure black or pure white text for readable contrast on any solid hex fill. */
export function getReadableTextOnHex(hex: string): '#000000' | '#FFFFFF' {
  const lum = getRelativeLuminance(hex);
  return lum > 0.34 ? '#000000' : '#FFFFFF';
}

export function getDefaultProductPageTheme(): ProductPageTheme {
  return {
    enabled: false,
    accent: '#FF5500',
    on_accent: '#000000',
    background: '',
    surface: '',
  };
}

export function sanitizeProductPageTheme(raw: unknown): ProductPageTheme | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!obj.enabled) return null;

  const accent = isValidHexColor(obj.accent) ? obj.accent.trim().toUpperCase() : '';
  if (!accent) return null;

  const onAccent = isValidHexColor(obj.on_accent)
    ? obj.on_accent.trim().toUpperCase()
    : getReadableTextOnHex(accent);

  const background = isValidHexColor(obj.background) ? obj.background.trim().toUpperCase() : '';
  const surface = isValidHexColor(obj.surface) ? obj.surface.trim().toUpperCase() : '';

  return {
    enabled: true,
    accent,
    on_accent: onAccent,
    background,
    surface,
  };
}

/**
 * Generates scoped CSS custom properties applied strictly to a single product page wrapper.
 * Does not affect Navbar, Footer, Home, or any other page on the site.
 */
export function buildProductThemeStyle(
  theme: ProductPageTheme | null | undefined,
): CSSProperties | undefined {
  const safe = sanitizeProductPageTheme(theme);
  if (!safe) return undefined;

  const accent = safe.accent;
  const onAccent = safe.on_accent || getReadableTextOnHex(accent);
  const vars: Record<string, string> = {
    '--page-accent': accent,
    '--page-on-accent': onAccent,
    '--page-accent-soft': hexToRgba(accent, 0.14),
    '--page-accent-glow': hexToRgba(accent, 0.24),
    '--page-accent-border': hexToRgba(accent, 0.45),
    '--brand-primary': accent,
    '--brand-hover': accent,
    '--brand-accent': accent,
    '--brand-glow': hexToRgba(accent, 0.2),
    '--on-brand': onAccent,
    '--border-strong': accent,
    '--spotlight-core': hexToRgba(accent, 0.22),
    '--spotlight-edge': hexToRgba(accent, 0.08),
    '--card-spotlight': hexToRgba(accent, 0.12),
    '--status-success': accent,
    '--status-success-bg': hexToRgba(accent, 0.12),
    '--status-success-border': hexToRgba(accent, 0.38),
  };

  if (safe.background) {
    const isLightBg = getRelativeLuminance(safe.background) > 0.45;
    const defaultSurface = isLightBg ? '#FFFFFF' : hexToRgba('#FFFFFF', 0.05);
    const surfaceVal = safe.surface || defaultSurface;

    vars['--bg-primary'] = safe.background;
    vars['--bg-secondary'] = isLightBg ? 'rgba(0, 0, 0, 0.035)' : 'rgba(255, 255, 255, 0.04)';
    vars['--surface-primary'] = surfaceVal;
    vars['--surface-elevated'] = surfaceVal;
    vars['--surface-hover'] = isLightBg ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.08)';
    vars['--text-primary'] = isLightBg ? '#000000' : '#FFFFFF';
    vars['--text-secondary'] = isLightBg ? 'rgba(0, 0, 0, 0.72)' : 'rgba(255, 255, 255, 0.76)';
    vars['--text-muted'] = isLightBg ? 'rgba(0, 0, 0, 0.56)' : 'rgba(255, 255, 255, 0.56)';
    vars['--border-subtle'] = isLightBg ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.12)';
    vars['--border-default'] = isLightBg ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.22)';
    vars['--grid-line'] = isLightBg ? 'rgba(0, 0, 0, 0.055)' : 'rgba(255, 255, 255, 0.06)';
  } else if (safe.surface) {
    vars['--surface-primary'] = safe.surface;
    vars['--surface-elevated'] = safe.surface;
  }

  return vars as CSSProperties;
}
