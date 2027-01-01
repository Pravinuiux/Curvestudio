import { Palette, RotateCcw } from 'lucide-react';
import {
  buildProductThemeStyle,
  getDefaultProductPageTheme,
  getReadableTextOnHex,
  isValidHexColor,
  PRODUCT_THEME_PRESETS,
} from '../../lib/productTheme.ts';
import type { ProductPageTheme } from '../../types/studio.ts';

interface AdminProductThemeFieldProps {
  value: ProductPageTheme;
  productName: string;
  onChange: (next: ProductPageTheme) => void;
}

export function AdminProductThemeField({
  value,
  productName,
  onChange,
}: AdminProductThemeFieldProps) {
  const accentSafe = isValidHexColor(value.accent) ? value.accent : '#FF5500';
  const onAccentSafe = isValidHexColor(value.on_accent)
    ? value.on_accent
    : getReadableTextOnHex(accentSafe);
  const bgSafe = isValidHexColor(value.background) ? value.background : '';
  const surfaceSafe = isValidHexColor(value.surface) ? value.surface : '';

  const previewStyle = value.enabled ? buildProductThemeStyle(value) : undefined;

  const setAccent = (hex: string) => {
    const upper = hex.toUpperCase();
    onChange({
      ...value,
      enabled: true,
      accent: upper,
      on_accent: isValidHexColor(upper) ? getReadableTextOnHex(upper) : value.on_accent,
    });
  };

  return (
    <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-primary p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-primary text-[#FF5500]">
            <Palette className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-text-primary">
              Product Page Colour Tone
            </p>
            <p className="text-xs leading-relaxed text-text-muted">
              Customize only this product&apos;s page colours. The rest of your Curve Studio site stays unchanged.
            </p>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-primary">
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(e) => onChange({ ...value, enabled: e.target.checked })}
            className="h-4 w-4 accent-[#FF5500]"
          />
          Custom colours
        </label>
      </div>

      {value.enabled && (
        <div className="space-y-4 border-t border-border-subtle pt-4">
          {/* Quick 1-click presets */}
          <div>
            <p className="text-xs font-medium text-text-secondary">Quick presets</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRODUCT_THEME_PRESETS.map((preset) => {
                const isSelected =
                  accentSafe.toUpperCase() === preset.accent.toUpperCase() &&
                  (bgSafe || '').toUpperCase() === (preset.background || '').toUpperCase();

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        enabled: true,
                        accent: preset.accent,
                        on_accent: preset.on_accent,
                        background: preset.background || '',
                        surface: preset.surface || '',
                      })
                    }
                    className={`inline-flex min-h-[34px] items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[#FF5500] bg-bg-primary text-text-primary'
                        : 'border-border-subtle bg-bg-primary text-text-secondary hover:border-border-default hover:text-text-primary'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-border-default"
                      style={{ backgroundColor: preset.accent }}
                    />
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Individual colour pickers */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Accent Colour */}
            <div className="rounded-xl border border-border-subtle bg-bg-primary p-3">
              <label className="block text-xs font-medium text-text-primary">
                Primary accent colour
              </label>
              <p className="mt-0.5 text-[11px] text-text-muted">
                Buttons, labels, icons, highlights &amp; hero glow
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Pick primary accent colour"
                  value={accentSafe}
                  onChange={(e) => setAccent(e.target.value)}
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-border-default bg-transparent p-0.5"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={value.accent}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      accent: e.target.value.toUpperCase(),
                      on_accent: isValidHexColor(e.target.value)
                        ? getReadableTextOnHex(e.target.value)
                        : value.on_accent,
                    })
                  }
                  placeholder="#2563EB"
                  className="form-input h-10 flex-1 font-mono text-xs uppercase"
                />
              </div>
            </div>

            {/* Button Text Contrast */}
            <div className="rounded-xl border border-border-subtle bg-bg-primary p-3">
              <label className="block text-xs font-medium text-text-primary">
                Button text colour
              </label>
              <p className="mt-0.5 text-[11px] text-text-muted">
                Auto-picked for crisp contrast, or choose manually
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ ...value, on_accent: '#000000' })}
                  className={`h-10 flex-1 rounded-lg border font-display text-xs font-semibold transition-colors ${
                    onAccentSafe === '#000000'
                      ? 'border-[#FF5500] bg-[#000000] text-[#FFFFFF]'
                      : 'border-border-subtle bg-surface-primary text-text-secondary hover:border-border-default'
                  }`}
                >
                  Black text
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, on_accent: '#FFFFFF' })}
                  className={`h-10 flex-1 rounded-lg border font-display text-xs font-semibold transition-colors ${
                    onAccentSafe === '#FFFFFF'
                      ? 'border-[#FF5500] bg-[#FFFFFF] text-[#000000]'
                      : 'border-border-subtle bg-surface-primary text-text-secondary hover:border-border-default'
                  }`}
                >
                  White text
                </button>
              </div>
            </div>

            {/* Optional Background Tint */}
            <div className="rounded-xl border border-border-subtle bg-bg-primary p-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-text-primary">
                  Page background <span className="font-normal text-text-muted">(optional)</span>
                </label>
                {bgSafe && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...value, background: '', surface: '' })}
                    className="text-[11px] text-text-muted hover:text-[#FF5500]"
                  >
                    Auto
                  </button>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-text-muted">
                Leave empty to follow Light / Dark mode
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Pick optional page background colour"
                  value={bgSafe || '#0B1220'}
                  onChange={(e) =>
                    onChange({ ...value, background: e.target.value.toUpperCase() })
                  }
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-border-default bg-transparent p-0.5"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={value.background || ''}
                  onChange={(e) =>
                    onChange({ ...value, background: e.target.value.toUpperCase() })
                  }
                  placeholder="Auto (site theme)"
                  className="form-input h-10 flex-1 font-mono text-xs uppercase"
                />
              </div>
            </div>

            {/* Optional Card Surface */}
            <div className="rounded-xl border border-border-subtle bg-bg-primary p-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-text-primary">
                  Card surface <span className="font-normal text-text-muted">(optional)</span>
                </label>
                {surfaceSafe && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...value, surface: '' })}
                    className="text-[11px] text-text-muted hover:text-[#FF5500]"
                  >
                    Auto
                  </button>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-text-muted">
                Optional tint for feature &amp; detail panels
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Pick optional card surface colour"
                  value={surfaceSafe || '#111B2E'}
                  onChange={(e) =>
                    onChange({ ...value, surface: e.target.value.toUpperCase() })
                  }
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-border-default bg-transparent p-0.5"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={value.surface || ''}
                  onChange={(e) =>
                    onChange({ ...value, surface: e.target.value.toUpperCase() })
                  }
                  placeholder="Auto"
                  className="form-input h-10 flex-1 font-mono text-xs uppercase"
                />
              </div>
            </div>
          </div>

          {/* Live Mini Preview */}
          <div
            style={previewStyle}
            className="product-themed-page rounded-xl border border-border-subtle bg-bg-primary p-4 transition-colors"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow-label text-[10px]">Live page preview</p>
                <p className="mt-1 font-display text-base font-semibold text-text-primary">
                  {productName || 'Your Product Page'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="btn-primary min-h-[36px] px-4 text-xs">
                  Download App
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onChange(getDefaultProductPageTheme())}
              className="inline-flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-[#FF5500]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Studio default
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
