'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileDown,
  FileEdit,
  ImagePlus,
  Loader2,
  RotateCcw,
  Undo2,
  Upload,
} from 'lucide-react';
import SpellCheckHint from './SpellCheckHint';
import { useUnsavedChanges } from './UnsavedChangesGuard';
import type { GalleryImageRecord } from '@/lib/content-store';
import { autoCorrectText } from '@/lib/admin-spellcheck';
import { compressImageUnder1MB, formatFileSize } from '@/lib/compress-image';
import {
  draftKeyGallery,
  formatDraftTime,
  readDraft,
  removeDraft,
  writeDraft,
} from '@/lib/admin-drafts';
import { galleryImageCreateSchema } from '@/lib/validation';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

function clampDim(val: number, fallback: number): number {
  if (!Number.isFinite(val) || val <= 0) return fallback;
  return Math.max(100, Math.min(6000, Math.round(val)));
}

interface GallerySnapshot {
  img: string;
  title: string;
  description: string;
  url: string;
  width: number;
  height: number;
  sortOrder: number;
}

function serialize(s: GallerySnapshot): string {
  return JSON.stringify({
    img: s.img.trim(),
    title: s.title.trim(),
    description: s.description.trim(),
    url: s.url.trim(),
    width: s.width,
    height: s.height,
    sortOrder: s.sortOrder,
  });
}

interface Props {
  initialItem: GalleryImageRecord | null;
  defaultSortOrder?: number;
}

export default function AdminGalleryEditor({ initialItem, defaultSortOrder = 1 }: Props) {
  const router = useRouter();
  const guard = useUnsavedChanges();
  const isNew = initialItem === null;
  const draftStorageKey = draftKeyGallery(isNew ? 'new' : initialItem.id);

  const [baseline, setBaseline] = useState<GallerySnapshot>(() =>
    initialItem
      ? {
          img: initialItem.img,
          title: initialItem.title,
          description: initialItem.description,
          url: initialItem.url || '/destinations',
          width: initialItem.width || 800,
          height: initialItem.height || 600,
          sortOrder: initialItem.sortOrder ?? 0,
        }
      : {
          img: '',
          title: '',
          description: '',
          url: '/destinations',
          width: 800,
          height: 600,
          sortOrder: defaultSortOrder,
        }
  );

  const [img, setImg] = useState(baseline.img);
  const [title, setTitle] = useState(baseline.title);
  const [description, setDescription] = useState(baseline.description);
  const [url, setUrl] = useState(baseline.url);
  const [width, setWidth] = useState(baseline.width);
  const [height, setHeight] = useState(baseline.height);
  const [sortOrder, setSortOrder] = useState(baseline.sortOrder);

  const [fieldErrors, setFieldErrors] = useState<{ img?: string; title?: string; url?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [autoFixToast, setAutoFixToast] = useState<{
    fixes: { from: string; to: string }[];
    undo: () => void;
  } | null>(null);
  const autoFixTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (autoFixTimerRef.current) window.clearTimeout(autoFixTimerRef.current);
    };
  }, []);

  const runAutoCorrect = useCallback(
    (value: string, apply: (next: string) => void) => {
      const { corrected, fixes } = autoCorrectText(value);
      if (fixes.length === 0 || corrected === value) return;
      const previous = value;
      apply(corrected);
      setAutoFixToast({
        fixes,
        undo: () => {
          apply(previous);
          setAutoFixToast(null);
        },
      });
      if (autoFixTimerRef.current) window.clearTimeout(autoFixTimerRef.current);
      autoFixTimerRef.current = window.setTimeout(() => setAutoFixToast(null), 5000);
    },
    []
  );

  // Instant local preview
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [availableDraft, setAvailableDraft] = useState<{
    data: GallerySnapshot;
    savedAt: string;
  } | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  const currentSnapshot: GallerySnapshot = useMemo(
    () => ({ img, title, description, url, width, height, sortOrder }),
    [img, title, description, url, width, height, sortOrder]
  );

  const isDirty = useMemo(
    () => serialize(currentSnapshot) !== serialize(baseline),
    [currentSnapshot, baseline]
  );

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  useEffect(() => {
    const draft = readDraft<GallerySnapshot>(draftStorageKey);
    if (draft && draft.data) {
      if (serialize(draft.data) !== serialize(baseline)) {
        setAvailableDraft(draft);
      } else {
        removeDraft(draftStorageKey);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftStorageKey]);

  const applySnapshot = (snap: GallerySnapshot) => {
    setImg(snap.img);
    setTitle(snap.title);
    setDescription(snap.description);
    setUrl(snap.url);
    setWidth(snap.width);
    setHeight(snap.height);
    setSortOrder(snap.sortOrder);
    setFieldErrors({});
  };

  useEffect(() => {
    if (!guard) return;
    guard.register({
      isDirty,
      label: title.trim() || (isNew ? 'New Gallery Photo' : 'Gallery Photo'),
      onSaveDraft: () => {
        writeDraft(draftStorageKey, currentSnapshot);
      },
      onDiscard: () => {
        removeDraft(draftStorageKey);
      },
    });
  }, [guard, isDirty, title, isNew, draftStorageKey, currentSnapshot]);

  useEffect(() => {
    return () => {
      guard?.register(null);
    };
  }, [guard]);

  const handleUpload = async (file: File) => {
    setError(null);
    setNotice(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        img: 'Please choose a PNG, JPG, or WebP photo.',
      }));
      return;
    }
    if (file.size === 0 || file.size > MAX_INPUT_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        img: 'Photo must be smaller than 15 MB.',
      }));
      return;
    }

    // Show instant local preview before compression/upload finishes
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    const instantUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(instantUrl);
    setUploading(true);
    setFieldErrors((prev) => ({ ...prev, img: undefined }));

    try {
      const compressed = await compressImageUnder1MB(file);
      const fd = new FormData();
      fd.append('file', compressed.file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? 'Upload failed. Please try again.');
        URL.revokeObjectURL(instantUrl);
        setLocalPreviewUrl(null);
        return;
      }
      setImg(data.url);
      setWidth(clampDim(compressed.width, 800));
      setHeight(clampDim(compressed.height, 600));
      URL.revokeObjectURL(instantUrl);
      setLocalPreviewUrl(null);

      if (!title.trim()) {
        const cleanName = file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .trim()
          .slice(0, 80);
        if (cleanName.length >= 2) {
          setTitle(cleanName);
          setFieldErrors((prev) => ({ ...prev, title: undefined }));
        }
      }
      setNotice(
        compressed.wasCompressed
          ? `Photo uploaded & auto-compressed (${formatFileSize(compressed.originalBytes)} → ${formatFileSize(compressed.compressedBytes)})!`
          : 'Photo uploaded! Click Save to publish.'
      );
    } catch {
      setError('Network error uploading photo.');
      URL.revokeObjectURL(instantUrl);
      setLocalPreviewUrl(null);
    } finally {
      setUploading(false);
    }
  };

  const saveDraftNow = () => {
    const saved = writeDraft(draftStorageKey, currentSnapshot);
    if (saved) {
      setDraftSavedAt(saved.savedAt);
      setAvailableDraft(null);
      setNotice('Saved to draft locally.');
    }
  };

  const submitSave = useCallback(async () => {
    if (!isDirty || saving || uploading) return;
    setError(null);
    setNotice(null);

    const parsed = galleryImageCreateSchema.safeParse({
      img,
      title,
      description,
      url: url || '/destinations',
      width,
      height,
      sortOrder,
    });

    if (!parsed.success) {
      const next: { img?: string; title?: string; url?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'img' && !next.img) next.img = 'Please upload a photo first.';
        if (issue.path[0] === 'title' && !next.title) next.title = issue.message;
        if (issue.path[0] === 'url' && !next.url) next.url = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const res = await fetch(
        isNew ? '/api/admin/gallery' : `/api/admin/gallery/${initialItem.id}`,
        {
          method: isNew ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsed.data),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        item?: GalleryImageRecord;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Failed to save photo.');
        return;
      }

      removeDraft(draftStorageKey);
      setDraftSavedAt(null);
      setAvailableDraft(null);
      const savedSnap: GallerySnapshot = {
        img: parsed.data.img,
        title: parsed.data.title,
        description: parsed.data.description,
        url: parsed.data.url,
        width: parsed.data.width,
        height: parsed.data.height,
        sortOrder: parsed.data.sortOrder,
      };
      setBaseline(savedSnap);
      applySnapshot(savedSnap);
      setNotice(isNew ? 'Photo added to gallery!' : 'Photo updated!');

      if (isNew && data.item?.id) {
        guard?.register(null);
        router.replace(`/admin/gallery/${encodeURIComponent(data.item.id)}`);
      } else {
        router.refresh();
      }
    } catch {
      setError('Network error saving photo.');
    } finally {
      setSaving(false);
    }
  }, [isDirty, saving, uploading, img, title, description, url, width, height, sortOrder, isNew, initialItem, draftStorageKey, guard, router]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (isDirty && !saving && !uploading) submitSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDirty, saving, uploading, submitSave]);

  const activePreview = localPreviewUrl || img;

  return (
    <div className="space-y-6 pb-28 max-w-3xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-muted">
            <button
              type="button"
              onClick={() =>
                guard ? guard.back('/admin/gallery') : router.push('/admin/gallery')
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-teal-950/15 bg-white px-3 py-1.5 text-teal-950 hover:border-teal-600 transition active:scale-[0.97] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Gallery
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-teal-700 font-bold truncate max-w-[200px]">
              {isNew ? 'Upload Photo' : title || 'Edit Photo'}
            </span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
            {isNew ? 'Upload a Photo' : 'Edit Gallery Photo'}
          </h1>
        </div>

        <button
          type="button"
          disabled={!isDirty || saving}
          onClick={saveDraftNow}
          className="btn-outline-dark !min-h-[40px] !px-4 !py-2 !text-xs w-fit disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          Save Draft
        </button>
      </div>

      {availableDraft && (
        <div className="crossfade-in flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <FileEdit className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-bold">You have an unsaved draft</p>
              <p className="text-xs text-amber-900/80">
                Saved on {formatDraftTime(availableDraft.savedAt)}.
              </p>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                applySnapshot(availableDraft.data);
                setDraftSavedAt(availableDraft.savedAt);
                setAvailableDraft(null);
                setNotice('Draft restored.');
              }}
              className="btn-amber !min-h-[38px] !px-4 !py-1.5 !text-xs"
            >
              Restore
            </button>
            <button
              type="button"
              onClick={() => {
                removeDraft(draftStorageKey);
                setAvailableDraft(null);
                setDraftSavedAt(null);
              }}
              className="btn-outline-dark !min-h-[38px] !px-4 !py-1.5 !text-xs"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="crossfade-in flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div role="status" className="crossfade-in flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {notice}
        </div>
      )}

      {autoFixToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 inline-flex max-w-[92vw] flex-wrap items-center gap-2 rounded-full bg-teal-950 px-4 py-2 text-xs font-semibold text-white shadow-xl crossfade-in"
        >
          <span>
            Autocorrected{' '}
            {autoFixToast.fixes.slice(0, 2).map((f, i) => (
              <span key={f.from}>
                {i > 0 ? ', ' : ''}
                <span className="line-through opacity-65">{f.from}</span> →{' '}
                <span className="text-amber-300">{f.to}</span>
              </span>
            ))}
          </span>
          <button
            type="button"
            onClick={autoFixToast.undo}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-white/25 cursor-pointer"
          >
            <Undo2 className="h-3 w-3" aria-hidden="true" />
            Undo
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSave();
        }}
        noValidate
        className="rounded-3xl border border-teal-950/10 bg-white p-5 sm:p-8 shadow-card space-y-6"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleUpload(f);
            e.target.value = '';
          }}
        />

        {/* Photo Upload Zone with Instant Preview */}
        <div className="space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
            1. Photo *
          </span>
          <div
            role="button"
            tabIndex={0}
            onClick={() => !uploading && fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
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
              if (f) handleUpload(f);
            }}
            className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              dragActive
                ? 'border-teal-600 bg-teal-50/70'
                : fieldErrors.img
                ? 'border-red-300 bg-red-50/40'
                : 'border-teal-950/20 bg-canvas hover:border-teal-600/60 hover:bg-teal-50/30'
            } ${activePreview ? 'p-2' : 'px-6 py-12 text-center'}`}
          >
            {activePreview ? (
              <div className="relative w-full">
                <img
                  src={activePreview}
                  alt={title || 'Uploaded photo preview'}
                  className="aspect-[16/10] w-full rounded-xl object-cover bg-teal-950/10"
                />
                {uploading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-teal-950/55 backdrop-blur-sm text-white">
                    <Loader2 className="h-6 w-6 animate-spin text-amber-400" aria-hidden="true" />
                    <span className="text-xs font-bold">Compressing &amp; uploading...</span>
                  </div>
                ) : (
                  <span className="absolute bottom-3 right-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-bold text-teal-950 shadow-md backdrop-blur-md">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Change Photo
                  </span>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-600/15">
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="text-sm font-bold text-teal-950">Click to upload a photo</p>
                <p className="text-xs text-ink-muted">
                  or drag and drop • PNG, JPG or WebP (auto-compressed under 1 MB)
                </p>
              </div>
            )}
          </div>
          {fieldErrors.img && <p className="text-xs font-medium text-red-600">{fieldErrors.img}</p>}
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <label htmlFor="gal-title" className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
            2. Photo Title *
          </label>
          <input
            id="gal-title"
            type="text"
            spellCheck
            autoCorrect="on"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: undefined }));
            }}
            onBlur={() => runAutoCorrect(title, setTitle)}
            placeholder="e.g. Goa Sunset Beach"
            className="min-h-[48px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm sm:text-base text-ink outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15"
          />
          <SpellCheckHint value={title} onApply={setTitle} />
          {fieldErrors.title && <p className="text-xs font-medium text-red-600">{fieldErrors.title}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="gal-desc" className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
              Location / Caption <span className="font-normal normal-case text-ink-muted">(optional)</span>
            </label>
            <input
              id="gal-desc"
              type="text"
              spellCheck
              autoCorrect="on"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => runAutoCorrect(description, setDescription)}
              placeholder="e.g. Krabi & Phi Phi, Thailand"
              className="min-h-[44px] w-full rounded-xl border border-teal-950/15 bg-canvas px-3.5 text-sm text-ink outline-none transition focus:border-teal-600 focus:bg-white"
            />
            <SpellCheckHint value={description} onApply={setDescription} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="gal-url" className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
              Link When Clicked
            </label>
            <input
              id="gal-url"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (fieldErrors.url) setFieldErrors((p) => ({ ...p, url: undefined }));
              }}
              placeholder="/destinations/thailand"
              className="min-h-[44px] w-full rounded-xl border border-teal-950/15 bg-canvas px-3.5 text-xs font-mono text-ink outline-none transition focus:border-teal-600 focus:bg-white"
            />
            {fieldErrors.url && <p className="text-xs font-medium text-red-600">{fieldErrors.url}</p>}
          </div>
        </div>

        {/* Sticky Bottom Glass Action Bar */}
        <div className="fixed inset-x-0 bottom-4 z-40 px-3 sm:px-6 pointer-events-none">
          <div className="pointer-events-auto mx-auto flex max-w-[820px] flex-wrap items-center justify-between gap-3 rounded-full glass-panel px-4 py-2.5 sm:px-6 shadow-[0_24px_56px_-16px_rgba(4,32,34,0.3)]">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isDirty ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                }`}
                aria-hidden="true"
              />
              <span className="text-teal-950">
                {isDirty ? 'Unsaved changes' : draftSavedAt ? 'Draft saved' : 'All changes saved'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isDirty && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    applySnapshot(baseline);
                    removeDraft(draftStorageKey);
                    setDraftSavedAt(null);
                    setAvailableDraft(null);
                    if (localPreviewUrl) {
                      URL.revokeObjectURL(localPreviewUrl);
                      setLocalPreviewUrl(null);
                    }
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-teal-950/15 bg-white/90 px-3.5 py-2 text-xs font-bold text-teal-950 hover:bg-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Revert
                </button>
              )}
              <button
                type="submit"
                disabled={!isDirty || saving || uploading}
                className="btn-primary !min-h-[40px] !px-5 !py-2 !text-xs sm:!text-sm disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Saving...
                  </>
                ) : isDirty ? (
                  isNew ? 'Publish Photo' : 'Save Changes'
                ) : (
                  'No Changes'
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
