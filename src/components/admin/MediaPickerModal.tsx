import { Check, Link2, Trash2, Upload, X } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { auth } from '../../lib/firebase.ts';
import {
  isSafeMediaOrLinkUrl,
  STUDIO_MEDIA_LIBRARY,
  type StudioMediaAsset,
} from '../../lib/siteDefaults.ts';
import { SafeImage } from '../SafeImage.tsx';

interface UploadedItem {
  filename: string;
  url: string;
  size: number;
  uploadedAt: number;
}

interface MediaPickerModalProps {
  open: boolean;
  currentValue: string;
  onClose: () => void;
  onSelect: (url: string) => void;
  title?: string;
}

type PickerCategory = 'All' | 'Uploaded' | StudioMediaAsset['category'];

const CATEGORIES: PickerCategory[] = [
  'All',
  'Uploaded',
  'Products',
  'Showcase',
  'Team',
  'Brand',
];

const ALLOWED_UPLOAD_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

export function MediaPickerModal({
  open,
  currentValue,
  onClose,
  onSelect,
  title = 'Choose image',
}: MediaPickerModalProps) {
  const [category, setCategory] = useState<PickerCategory>('All');
  const [customUrl, setCustomUrl] = useState(currentValue || '');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploads, setUploads] = useState<UploadedItem[]>([]);
  const [loadingUploads, setLoadingUploads] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCustomUrl(currentValue || '');
  }, [currentValue, open]);

  const loadUploadedMedia = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    setLoadingUploads(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/uploads', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as { uploads?: UploadedItem[] };
      setUploads(Array.isArray(data.uploads) ? data.uploads : []);
    } catch {
      // Keep built-in library usable even if listing fails
    } finally {
      setLoadingUploads(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setUploadError(null);
      setUrlError(null);
      void loadUploadedMedia();
    }
  }, [open, loadUploadedMedia]);

  const filteredAssets = useMemo(() => {
    if (category === 'Uploaded') return [];
    if (category === 'All') return STUDIO_MEDIA_LIBRARY;
    return STUDIO_MEDIA_LIBRARY.filter((a) => a.category === category);
  }, [category]);

  const showUploads = category === 'All' || category === 'Uploaded';

  if (!open) return null;

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customUrl.trim();
    if (!trimmed) {
      onSelect('');
      onClose();
      return;
    }
    if (!isSafeMediaOrLinkUrl(trimmed, false)) {
      setUrlError('Use a valid https://, http://, /uploads/, /src/assets/, or /assets/ image URL.');
      return;
    }
    setUrlError(null);
    onSelect(trimmed);
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!ALLOWED_UPLOAD_TYPES.has(file.type.toLowerCase())) {
      setUploadError('Please upload a PNG, JPG, WebP, or GIF image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be 5 MB or smaller.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setUploadError('Please sign in as the studio owner to upload images.');
      return;
    }

    setUploading(true);
    try {
      const token = await user.getIdToken();
      const buffer = await file.arrayBuffer();
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': file.type || 'application/octet-stream',
        },
        body: buffer,
      });

      const data = (await res.json().catch(() => null)) as
        | { url?: string; error?: string }
        | null;

      if (!res.ok || !data?.url) {
        setUploadError(data?.error || 'Could not upload image. Please try again.');
        return;
      }

      onSelect(data.url);
      onClose();
    } catch {
      setUploadError('Network error while uploading image. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteUpload = async (filename: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const user = auth.currentUser;
    if (!user) return;
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/uploads/${encodeURIComponent(filename)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setUploads((prev) => prev.filter((item) => item.filename !== filename));
      }
    } catch {
      // Ignore silently
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[22px] border border-border-default bg-bg-primary text-text-primary shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FF5500]">
              Studio Media
            </p>
            <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image picker"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-text-secondary transition-colors hover:border-[#FF5500] hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Upload + Paste URL Controls */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <form onSubmit={handleApplyUrl} className="space-y-2 md:col-span-8">
              <label htmlFor="media-picker-url" className="form-label flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-[#FF5500]" />
                Paste image URL
              </label>
              <div className="flex gap-2">
                <input
                  id="media-picker-url"
                  type="text"
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value);
                    if (urlError) setUrlError(null);
                  }}
                  placeholder="https://example.com/your-image.jpg"
                  className="form-input flex-1"
                />
                <button type="submit" className="btn-primary shrink-0 px-5">
                  Use URL
                </button>
              </div>
              {urlError && <p className="field-error">{urlError}</p>}
            </form>

            <div className="flex flex-col justify-end space-y-2 md:col-span-4">
              <span className="form-label">Or upload a file</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="btn-outline min-h-[44px] w-full"
              >
                <Upload className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload image'}
              </button>
            </div>
          </div>

          {uploadError && (
            <div
              role="alert"
              className="rounded-xl border border-[#FF5500]/60 bg-[#FF5500]/10 px-4 py-3 text-xs leading-relaxed text-text-primary"
            >
              {uploadError}
            </div>
          )}

          {/* Built-in Studio Library + Uploaded Images */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
              <h3 className="font-display text-sm font-semibold text-text-primary">
                Studio Library
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                      category === cat
                        ? 'bg-[#FF5500] font-semibold text-[#000000]'
                        : 'border border-border-subtle bg-surface-primary text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {cat === 'Uploaded' ? `Uploaded (${uploads.length})` : cat}
                  </button>
                ))}
              </div>
            </div>

            {category === 'Uploaded' && !loadingUploads && uploads.length === 0 ? (
              <div className="mt-6 rounded-xl border border-border-subtle bg-surface-primary px-6 py-12 text-center">
                <p className="font-display text-sm font-semibold text-text-primary">
                  No uploaded images yet
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Click &ldquo;Upload image&rdquo; above to add a PNG, JPG, WebP, or GIF from your device.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {showUploads &&
                  uploads.map((item) => {
                    const selected = currentValue === item.url;
                    return (
                      <div
                        key={item.filename}
                        onClick={() => {
                          onSelect(item.url);
                          onClose();
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelect(item.url);
                            onClose();
                          }
                        }}
                        className={`group relative cursor-pointer overflow-hidden rounded-xl border text-left transition-all ${
                          selected
                            ? 'border-[#FF5500] ring-2 ring-[#FF5500]/40'
                            : 'border-border-subtle hover:border-[#FF5500]'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-surface-primary">
                          <SafeImage
                            src={item.url}
                            alt={item.filename}
                            fallbackLabel="Uploaded image"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2 bg-surface-primary px-2.5 py-2">
                          <div className="min-w-0">
                            <p className="truncate font-display text-xs font-medium text-text-primary">
                              {item.filename}
                            </p>
                            <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#FF5500]">
                              Uploaded · {Math.max(1, Math.round(item.size / 1024))} KB
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => void handleDeleteUpload(item.filename, e)}
                            aria-label={`Delete ${item.filename}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                        {selected && (
                          <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FF5500] text-[#000000]">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    );
                  })}

                {filteredAssets.map((asset) => {
                  const selected = currentValue === asset.src;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        onSelect(asset.src);
                        onClose();
                      }}
                      className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                        selected
                          ? 'border-[#FF5500] ring-2 ring-[#FF5500]/40'
                          : 'border-border-subtle hover:border-[#FF5500]'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-surface-primary">
                        <SafeImage
                          src={asset.src}
                          alt={asset.label}
                          fallbackLabel={asset.label}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="bg-surface-primary px-2.5 py-2">
                        <p className="truncate font-display text-xs font-medium text-text-primary">
                          {asset.label}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
                          {asset.category}
                        </p>
                      </div>
                      {selected && (
                        <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FF5500] text-[#000000]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
