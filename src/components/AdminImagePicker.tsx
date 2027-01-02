'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ImagePlus,
  Link2,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { compressImageUnder1MB, formatFileSize } from '@/lib/compress-image';
import { useToast } from './Toaster';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

type PickerMode = 'upload' | 'url';

interface AdminImagePickerProps {
  value: string;
  alt: string;
  error?: string;
  aspectClass?: string;
  /** Optional live trip card overlay inside the preview */
  overlayTitle?: string;
  overlaySubtitle?: string;
  overlayPrice?: string;
  helperNote?: string;
  onChange: (url: string, meta?: { width?: number; height?: number; fileName?: string }) => void;
  onClearError?: () => void;
  onBusyChange?: (busy: boolean) => void;
}

function probeBrowserImage(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      } else {
        reject(new Error('invalid'));
      }
    };
    img.onerror = () => reject(new Error('failed'));
    img.src = src;
  });
}

export default function AdminImagePicker({
  value,
  alt,
  error,
  aspectClass = 'aspect-[4/3]',
  overlayTitle,
  overlaySubtitle,
  overlayPrice,
  helperNote,
  onChange,
  onClearError,
  onBusyChange,
}: AdminImagePickerProps) {
  const toast = useToast();
  const [mode, setMode] = useState<PickerMode>(() =>
    value && /^https?:\/\//i.test(value) ? 'url' : 'upload'
  );
  const [urlDraft, setUrlDraft] = useState(value);
  const [uploading, setUploading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [pickerError, setPickerError] = useState<string | null>(null);
  const [pickerNotice, setPickerNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const busy = uploading || fetching;

  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  useEffect(() => {
    setUrlDraft(value);
    setPreviewBroken(false);
  }, [value]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const handleUploadFile = async (file: File) => {
    setPickerError(null);
    setPickerNotice(null);
    onClearError?.();

    if (!ALLOWED_TYPES.includes(file.type)) {
      const msg = 'Please select a PNG, JPG, or WebP photo.';
      setPickerError(msg);
      toast?.error(msg);
      return;
    }
    if (file.size === 0 || file.size > MAX_INPUT_BYTES) {
      const msg = 'Please choose a photo smaller than 15 MB.';
      setPickerError(msg);
      toast?.error(msg);
      return;
    }

    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    const instantUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(instantUrl);
    setPreviewBroken(false);
    setUploading(true);

    try {
      const compressed = await compressImageUnder1MB(file);
      const fd = new FormData();
      fd.append('file', compressed.file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };

      if (!res.ok || !data.url) {
        URL.revokeObjectURL(instantUrl);
        setLocalPreviewUrl(null);
        const msg =
          data.error ?? 'Could not upload this photo right now. Please try again or paste an image URL.';
        setPickerError(msg);
        toast?.error(msg);
        return;
      }

      onChange(data.url, {
        width: compressed.width,
        height: compressed.height,
        fileName: file.name,
      });
      setUrlDraft(data.url);
      URL.revokeObjectURL(instantUrl);
      setLocalPreviewUrl(null);
      const okMsg = compressed.wasCompressed
        ? `Photo resized cleanly at high quality (${formatFileSize(compressed.originalBytes)} → ${formatFileSize(compressed.compressedBytes)}).`
        : 'Photo uploaded at original quality.';
      setPickerNotice(okMsg);
      toast?.success(okMsg);
    } catch {
      URL.revokeObjectURL(instantUrl);
      setLocalPreviewUrl(null);
      const msg = 'Connection issue while uploading. Please try again or paste an image URL.';
      setPickerError(msg);
      toast?.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleFetchUrl = async () => {
    const trimmed = urlDraft.trim();
    setPickerError(null);
    setPickerNotice(null);
    onClearError?.();

    if (!trimmed) {
      setPickerError('Please enter an image link first, or switch to Upload Photo.');
      return;
    }

    // Local relative paths (e.g. /images/manali.jpg or /uploads/...)
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
      setFetching(true);
      try {
        const dims = await probeBrowserImage(trimmed);
        onChange(trimmed, dims);
        setPreviewBroken(false);
        setPickerNotice('Image loaded & ready.');
      } catch {
        setPickerError(
          'We could not find an image at that path. Please check the link or upload a photo directly.'
        );
      } finally {
        setFetching(false);
      }
      return;
    }

    if (!/^https:\/\//i.test(trimmed)) {
      setPickerError('Please use a valid link starting with https:// or upload the photo directly.');
      return;
    }

    setFetching(true);
    try {
      const res = await fetch('/api/admin/fetch-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        provider?: string;
        sizeBytes?: number;
        error?: string;
      };

      if (!res.ok || !data.url) {
        const msg =
          data.error ?? 'Could not fetch that image link. Please check the URL or upload a photo directly.';
        setPickerError(msg);
        toast?.error(msg);
        return;
      }

      let dims: { width?: number; height?: number } = {};
      try {
        dims = await probeBrowserImage(data.url);
      } catch {
        const msg =
          'The link responded, but the image could not be displayed. Please save and upload it directly.';
        setPickerError(msg);
        toast?.error(msg);
        return;
      }

      onChange(data.url, dims);
      setUrlDraft(data.url);
      setPreviewBroken(false);
      const okMsg =
        data.provider === 'vercel-blob' ||
        data.provider === 'neon-postgres' ||
        data.provider === 'local-dev'
          ? `Photo fetched & saved${data.sizeBytes ? ` (${formatFileSize(data.sizeBytes)})` : ''}.`
          : 'Photo fetched & ready!';
      setPickerNotice(okMsg);
      toast?.success(okMsg);
    } catch {
      const msg =
        'Could not reach that image link right now. Please check your connection or upload a photo directly.';
      setPickerError(msg);
      toast?.error(msg);
    } finally {
      setFetching(false);
    }
  };

  const activePreview = localPreviewUrl || value;
  const displayedError = pickerError || error;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">
          Choose <strong className="text-teal-950">either</strong> Upload Photo{' '}
          <strong className="text-teal-950">or</strong> Image URL — only one is required.
        </p>

        {/* Clean Upload | URL Switcher */}
        <div
          role="tablist"
          aria-label="Choose image source"
          className="inline-flex rounded-full border border-teal-950/12 bg-canvas p-1 w-fit"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'upload'}
            onClick={() => {
              setMode('upload');
              setPickerError(null);
            }}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition cursor-pointer ${
              mode === 'upload'
                ? 'bg-teal-950 text-white shadow-xs'
                : 'text-ink-soft hover:text-teal-950'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload Photo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'url'}
            onClick={() => {
              setMode('url');
              setPickerError(null);
            }}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition cursor-pointer ${
              mode === 'url'
                ? 'bg-teal-950 text-white shadow-xs'
                : 'text-ink-soft hover:text-teal-950'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            Image URL
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        disabled={busy}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadFile(f);
          e.target.value = '';
        }}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Live Preview Box */}
        <div className="lg:col-span-5 space-y-1.5">
          <div
            role={mode === 'upload' ? 'button' : undefined}
            tabIndex={mode === 'upload' ? 0 : undefined}
            onClick={() => mode === 'upload' && !busy && fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (mode === 'upload' && (e.key === 'Enter' || e.key === ' ') && !busy) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const f = e.dataTransfer.files?.[0];
              if (f) {
                setMode('upload');
                handleUploadFile(f);
              }
            }}
            className={`group relative overflow-hidden rounded-2xl border-2 border-dashed transition ${
              mode === 'upload' ? 'cursor-pointer' : ''
            } ${
              dragActive
                ? 'border-teal-600 bg-teal-50/70'
                : displayedError
                ? 'border-red-300 bg-red-50/35'
                : 'border-teal-950/15 bg-canvas hover:border-teal-600/45'
            }`}
          >
            {activePreview && !previewBroken ? (
              <div className={`relative ${aspectClass} w-full bg-teal-950/10`}>
                <img
                  src={activePreview}
                  alt={alt || 'Photo preview'}
                  onError={() => setPreviewBroken(true)}
                  className="h-full w-full object-cover"
                />
                {(overlayTitle || overlaySubtitle || overlayPrice) && (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      {overlaySubtitle && (
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300 truncate">
                          {overlaySubtitle}
                        </p>
                      )}
                      {overlayTitle && (
                        <p className="font-editorial text-xl font-medium truncate">
                          {overlayTitle}
                        </p>
                      )}
                      {overlayPrice && (
                        <p className="text-xs font-bold text-white/95">
                          {overlayPrice} <span className="font-normal text-white/70">/ person</span>
                        </p>
                      )}
                    </div>
                  </>
                )}

                {busy && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-teal-950/55 backdrop-blur-sm text-white">
                    <Loader2 className="h-6 w-6 animate-spin text-amber-400" aria-hidden="true" />
                    <span className="text-xs font-bold">
                      {uploading ? 'Compressing & uploading…' : 'Fetching photo…'}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`flex ${aspectClass} w-full flex-col items-center justify-center gap-2 p-5 text-center`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-600/15">
                  {busy ? (
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <p className="text-xs sm:text-sm font-bold text-teal-950">
                  {busy
                    ? uploading
                      ? 'Compressing & uploading…'
                      : 'Fetching photo…'
                    : previewBroken
                    ? 'Could not display this photo'
                    : 'No photo added yet'}
                </p>
                <p className="text-[11px] text-ink-muted">
                  Drop a photo here or use the controls
                </p>
              </div>
            )}
          </div>
          {helperNote && <p className="text-[11px] text-ink-muted">{helperNote}</p>}
        </div>

        {/* Mode Controls */}
        <div className="lg:col-span-7 space-y-3.5">
          {mode === 'upload' ? (
            <div className="rounded-2xl border border-teal-950/10 bg-canvas-soft/60 p-4 sm:p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-950">
                Upload from device
              </p>
              <p className="text-xs text-ink-soft leading-relaxed">
                Supports PNG, JPG, or WebP up to 15 MB. We automatically compress your photo under 1 MB for fast page loads.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary !min-h-[42px] !px-4 !py-2 !text-xs disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Compressing &amp; Uploading…
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {value ? 'Replace Photo' : 'Choose Photo'}
                    </>
                  )}
                </button>
                {value && !busy && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('');
                      setUrlDraft('');
                      setPreviewBroken(false);
                      setPickerNotice(null);
                      setPickerError(null);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-teal-950/10 bg-canvas-soft/60 p-4 sm:p-5 space-y-3">
              <label
                htmlFor="picker-url-input"
                className="block text-xs font-bold uppercase tracking-wider text-teal-950"
              >
                Paste Image URL
              </label>
              <p className="text-xs text-ink-soft leading-relaxed">
                Paste a direct <span className="font-mono">https://</span> image link (or <span className="font-mono">/images/…</span>) and tap <strong>Fetch</strong> to preview it.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="picker-url-input"
                  type="text"
                  value={urlDraft}
                  onChange={(e) => {
                    setUrlDraft(e.target.value);
                    setPickerError(null);
                    setPickerNotice(null);
                    onClearError?.();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleFetchUrl();
                    }
                  }}
                  placeholder="https://example.com/beach.jpg"
                  className="min-h-[44px] flex-1 rounded-xl border border-teal-950/15 bg-white px-3.5 text-xs font-mono text-ink placeholder:text-ink-muted/65 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
                <button
                  type="button"
                  disabled={busy || !urlDraft.trim()}
                  onClick={handleFetchUrl}
                  className="btn-primary !min-h-[44px] !px-5 !py-2 !text-xs shrink-0 disabled:opacity-50"
                >
                  {fetching ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Fetching…
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Fetch
                    </>
                  )}
                </button>
              </div>
              {value && !busy && (
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    setUrlDraft('');
                    setPreviewBroken(false);
                    setPickerNotice(null);
                    setPickerError(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear current photo
                </button>
              )}
            </div>
          )}

          {pickerNotice && !displayedError && (
            <div
              role="status"
              className="crossfade-in flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{pickerNotice}</span>
            </div>
          )}

          {displayedError && (
            <div
              data-field-error="true"
              role="alert"
              className="crossfade-in rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 space-y-2"
            >
              <p className="flex items-start gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                <span>{displayedError}</span>
              </p>
              {mode === 'url' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('upload');
                    setPickerError(null);
                  }}
                  className="inline-flex items-center gap-1 font-bold text-teal-800 underline underline-offset-4 hover:text-teal-600 cursor-pointer"
                >
                  <Upload className="h-3 w-3" aria-hidden="true" />
                  Upload photo directly instead
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
