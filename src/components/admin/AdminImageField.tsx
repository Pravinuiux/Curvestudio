import { Image as ImageIcon, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '../SafeImage.tsx';
import { MediaPickerModal } from './MediaPickerModal.tsx';

interface AdminImageFieldProps {
  label: string;
  description?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  defaultValue?: string;
  aspectClass?: string;
}

export function AdminImageField({
  label,
  description,
  value,
  onChange,
  defaultValue,
  aspectClass = 'aspect-[16/10]',
}: AdminImageFieldProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface-primary p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className={`group relative w-full shrink-0 overflow-hidden rounded-xl border border-border-default bg-bg-secondary sm:w-44 ${aspectClass}`}
          title="Click to change image"
        >
          {value ? (
            <SafeImage
              src={value}
              alt={label}
              fallbackLabel={label}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-text-muted">
              <ImageIcon className="h-6 w-6" />
              <span className="font-mono text-[10px] uppercase tracking-[0.06em]">No image</span>
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-[#000000]/55 opacity-0 transition-opacity group-hover:opacity-100">
            <span className="rounded-full bg-[#FF5500] px-3 py-1 font-display text-xs font-semibold text-[#000000]">
              Change
            </span>
          </div>
        </button>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div>
            <p className="font-display text-sm font-semibold text-text-primary">{label}</p>
            {description && (
              <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{description}</p>
            )}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://..., /uploads/..., or /src/assets/..."
            className="form-input text-xs"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="btn-primary min-h-[36px] px-4 py-1.5 text-xs"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Choose image
            </button>
            {defaultValue && value !== defaultValue && (
              <button
                type="button"
                onClick={() => onChange(defaultValue)}
                className="btn-outline min-h-[36px] px-3.5 py-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset default
              </button>
            )}
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        currentValue={value}
        title={`Select image — ${label}`}
        onClose={() => setPickerOpen(false)}
        onSelect={onChange}
      />
    </div>
  );
}
