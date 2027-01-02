'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileDown,
  FileEdit,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import AdminImagePicker from './AdminImagePicker';
import { CharCounter } from './CharCounter';
import SpellCheckHint from './SpellCheckHint';
import { useToast } from './Toaster';
import { useUnsavedChanges } from './UnsavedChangesGuard';
import type { GalleryImageRecord } from '@/lib/content-store';
import { autoCorrectText } from '@/lib/admin-spellcheck';
import {
  draftKeyGallery,
  formatDraftTime,
  readDraft,
  removeDraft,
  writeDraft,
} from '@/lib/admin-drafts';
import { galleryImageCreateSchema } from '@/lib/validation';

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
  const toast = useToast();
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

  const [fieldErrors, setFieldErrors] = useState<{
    img?: string;
    title?: string;
    description?: string;
    url?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  const runAutoCorrect = useCallback(
    (value: string, apply: (next: string) => void) => {
      const { corrected, fixes } = autoCorrectText(value);
      if (fixes.length === 0 || corrected === value) return;
      const previous = value;
      apply(corrected);
      const summary = fixes
        .slice(0, 2)
        .map((f) => `"${f.from}" → "${f.to}"`)
        .join(', ');
      toast?.info(`Autocorrected ${summary}`, {
        duration: 4500,
        action: {
          label: 'Undo',
          onClick: () => apply(previous),
        },
      });
    },
    [toast]
  );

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

  const saveDraftNow = () => {
    const saved = writeDraft(draftStorageKey, currentSnapshot);
    if (saved) {
      setDraftSavedAt(saved.savedAt);
      setAvailableDraft(null);
      setNotice('Saved to draft locally.');
      toast?.warning('Saved to draft locally.');
    }
  };

  const submitSave = useCallback(async () => {
    if (!isDirty || saving || imageBusy) return;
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
      const next: { img?: string; title?: string; description?: string; url?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'img' && !next.img) next.img = 'Please upload a photo first.';
        if (issue.path[0] === 'title' && !next.title) next.title = issue.message;
        if (issue.path[0] === 'description' && !next.description) next.description = issue.message;
        if (issue.path[0] === 'url' && !next.url) next.url = issue.message;
      }
      setFieldErrors(next);
      const firstMsg = Object.values(next).find(Boolean) ?? 'Please check the highlighted fields.';
      setError(firstMsg);
      toast?.error(firstMsg, { duration: 6000 });
      window.requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>('[data-field-error="true"]');
        if (!el) return;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusable = el.parentElement?.querySelector<HTMLElement>('input, textarea, select, button');
        focusable?.focus({ preventScroll: true });
      });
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
        const msg = data.error ?? 'Failed to save photo.';
        setError(msg);
        toast?.error(msg);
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
      const okMsg = isNew ? 'Photo added to gallery!' : 'Photo updated!';
      setNotice(okMsg);
      toast?.success(okMsg);

      if (isNew && data.item?.id) {
        guard?.register(null);
        router.replace(`/admin/gallery/${encodeURIComponent(data.item.id)}`);
      } else {
        router.refresh();
      }
    } catch {
      const msg = 'Network error saving photo.';
      setError(msg);
      toast?.error(msg);
    } finally {
      setSaving(false);
    }
  }, [isDirty, saving, imageBusy, img, title, description, url, width, height, sortOrder, isNew, initialItem, draftStorageKey, guard, router, toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (isDirty && !saving && !imageBusy) submitSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDirty, saving, imageBusy, submitSave]);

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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSave();
        }}
        noValidate
        className="rounded-3xl border border-teal-950/10 bg-white p-5 sm:p-8 shadow-card space-y-6"
      >
        {/* Photo Picker (Upload OR Fetch URL) */}
        <div className="space-y-3">
          <span className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
            1. Photo *
          </span>
          <AdminImagePicker
            value={img}
            alt={title || 'Gallery photo preview'}
            error={fieldErrors.img}
            aspectClass="aspect-[16/10]"
            onChange={(nextUrl, meta) => {
              setImg(nextUrl);
              if (meta?.width) setWidth(clampDim(meta.width, 800));
              if (meta?.height) setHeight(clampDim(meta.height, 600));
              if (!title.trim() && meta?.fileName) {
                const cleanName = meta.fileName
                  .replace(/\.[^.]+$/, '')
                  .replace(/[-_]+/g, ' ')
                  .trim()
                  .slice(0, 80);
                if (cleanName.length >= 2) {
                  setTitle(cleanName);
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }
              setFieldErrors((prev) => ({ ...prev, img: undefined }));
            }}
            onClearError={() => setFieldErrors((prev) => ({ ...prev, img: undefined }))}
            onBusyChange={setImageBusy}
          />
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="gal-title" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
              2. Photo Title *
            </label>
            <CharCounter value={title} max={80} />
          </div>
          <input
            id="gal-title"
            type="text"
            maxLength={80}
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
          {fieldErrors.title && (
            <p data-field-error="true" role="alert" className="text-xs font-medium text-red-600">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="gal-desc" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                Location / Caption <span className="font-normal normal-case text-ink-muted">(optional)</span>
              </label>
              <CharCounter value={description} max={120} />
            </div>
            <input
              id="gal-desc"
              type="text"
              maxLength={120}
              spellCheck
              autoCorrect="on"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (fieldErrors.description) setFieldErrors((p) => ({ ...p, description: undefined }));
              }}
              onBlur={() => runAutoCorrect(description, setDescription)}
              placeholder="e.g. Krabi & Phi Phi, Thailand"
              className="min-h-[44px] w-full rounded-xl border border-teal-950/15 bg-canvas px-3.5 text-sm text-ink outline-none transition focus:border-teal-600 focus:bg-white"
            />
            <SpellCheckHint value={description} onApply={setDescription} />
            {fieldErrors.description && (
              <p data-field-error="true" role="alert" className="text-xs font-medium text-red-600">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="gal-url" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                Link When Clicked
              </label>
              <CharCounter value={url} max={300} />
            </div>
            <input
              id="gal-url"
              type="text"
              maxLength={300}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (fieldErrors.url) setFieldErrors((p) => ({ ...p, url: undefined }));
              }}
              placeholder="/destinations/thailand"
              className="min-h-[44px] w-full rounded-xl border border-teal-950/15 bg-canvas px-3.5 text-xs font-mono text-ink outline-none transition focus:border-teal-600 focus:bg-white"
            />
            {fieldErrors.url && (
              <p data-field-error="true" role="alert" className="text-xs font-medium text-red-600">
                {fieldErrors.url}
              </p>
            )}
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
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-teal-950/15 bg-white/90 px-3.5 py-2 text-xs font-bold text-teal-950 hover:bg-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Revert
                </button>
              )}
              <button
                type="submit"
                disabled={!isDirty || saving || imageBusy}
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
