import { Download, Loader2, Trash2, Upload } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { auth } from '../../lib/firebase.ts';

interface AdminAppFileFieldProps {
  platform: 'android' | 'ios';
  label: string;
  description: string;
  acceptExt: '.apk' | '.ipa';
  value: string;
  onChange: (url: string) => void;
}

const MAX_MB = 150;

export function AdminAppFileField({
  platform,
  label,
  description,
  acceptExt,
  value,
  onChange,
}: AdminAppFileFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState('');

  const displayFileName = value
    ? decodeURIComponent(value.split('/').pop() || value).slice(0, 60)
    : '';

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(acceptExt)) {
      setError(`Please select a valid ${acceptExt} file.`);
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`File must be ${MAX_MB} MB or smaller.`);
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setError('Please sign in again as the studio owner to upload files.');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const token = await user.getIdToken();
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/uploads/apps');
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.setRequestHeader('Content-Type', 'application/octet-stream');
        xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            setProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        };

        xhr.onload = () => {
          try {
            const parsed = JSON.parse(xhr.responseText || '{}') as {
              url?: string;
              error?: string;
            };
            if (xhr.status >= 200 && xhr.status < 300 && parsed.url) {
              onChange(parsed.url);
              resolve();
              return;
            }
            reject(new Error(parsed.error || 'Upload failed. Please try again.'));
          } catch {
            reject(new Error('Upload failed. Please try again.'));
          }
        };

        xhr.onerror = () => reject(new Error('Network error while uploading app package.'));
        xhr.send(file);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload file.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const applyManualUrl = () => {
    setError(null);
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    if (!/^https:\/\//i.test(trimmed) && !trimmed.startsWith('/uploads/apps/')) {
      setError('Direct download link must start with https:// or /uploads/apps/.');
      return;
    }
    onChange(trimmed);
    setManualUrl('');
  };

  return (
    <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-sm font-semibold text-text-primary">{label}</p>
          <p className="mt-0.5 text-xs text-text-muted">{description}</p>
        </div>
        <span className="shrink-0 rounded-md border border-[#FF5500]/40 bg-[#FF5500]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FF5500]">
          {acceptExt}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={acceptExt}
        onChange={handleFileSelected}
        className="hidden"
        aria-label={`Upload ${platform} ${acceptExt} file`}
      />

      {value ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-primary px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-xs font-medium text-text-primary">
              {displayFileName}
            </p>
            <p className="text-[10px] text-text-muted">Ready for direct user download</p>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href={value}
              download
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-default px-2.5 text-xs text-text-primary hover:border-[#FF5500] hover:text-[#FF5500]"
            >
              <Download className="h-3.5 w-3.5" /> Test
            </a>
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-default px-2.5 text-xs text-text-primary hover:border-[#FF5500] hover:text-[#FF5500]"
            >
              <Upload className="h-3.5 w-3.5" /> Replace
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label={`Remove ${label}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle text-text-muted hover:border-[#FF5500] hover:text-[#FF5500]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border-default bg-surface-primary px-4 py-3 text-xs font-semibold text-text-primary transition-colors hover:border-[#FF5500] hover:text-[#FF5500] disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#FF5500]" />
              Uploading {acceptExt}… {progress}%
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 text-[#FF5500]" />
              Upload {platform === 'android' ? 'Android APK' : 'iOS IPA'} file (max {MAX_MB} MB)
            </>
          )}
        </button>
      )}

      {uploading && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-subtle">
          <div
            className="h-full bg-[#FF5500] transition-all duration-150"
            style={{ width: `${Math.max(4, progress)}%` }}
          />
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          placeholder={`Or paste direct https:// ${acceptExt} URL`}
          className="form-input flex-1 py-2 text-xs"
        />
        <button
          type="button"
          onClick={applyManualUrl}
          className="rounded-xl border border-border-default px-3 text-xs font-semibold text-text-primary transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
        >
          Use URL
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#FF5500]">
          {error}
        </p>
      )}
    </div>
  );
}
