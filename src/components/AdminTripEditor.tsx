'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileDown,
  FileEdit,
  ImagePlus,
  IndianRupee,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import AnimatedDropdown from './AnimatedDropdown';
import SpellCheckHint from './SpellCheckHint';
import { useUnsavedChanges } from './UnsavedChangesGuard';
import type { ManagedDestination } from '@/lib/content-store';
import type { ItineraryDay } from '@/data/destinations';
import {
  autoCorrectText,
  ensureRupeePrefix,
  formatIndianPriceNumber,
  stripRupeePrefix,
} from '@/lib/admin-spellcheck';
import { compressImageUnder1MB, formatFileSize } from '@/lib/compress-image';
import {
  draftKeyTrip,
  formatDraftTime,
  readDraft,
  removeDraft,
  writeDraft,
} from '@/lib/admin-drafts';
import { destinationInputSchema, slugifyPlanName } from '@/lib/validation';

const INPUT_CLASS =
  'min-h-[44px] w-full rounded-xl border border-teal-950/15 bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted/65 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15';

interface TripFormSnapshot {
  plan: ManagedDestination;
  idealForText: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
}

function emptyPlan(defaultOrder: number): ManagedDestination {
  return {
    slug: '',
    name: '',
    regionLabel: '',
    country: 'India',
    category: 'domestic',
    featured: false,
    eyebrow: 'Popular Trip',
    tagline: '',
    duration: '',
    priceFrom: '',
    priceNote: 'per person • Hotels, transfers & sightseeing',
    bestSeason: '',
    visaStatus: 'No Visa Needed',
    idealFor: ['Families', 'Couples'],
    image: '',
    imageAlt: '',
    editorialIntro: '',
    highlights: [''],
    inclusions: [''],
    exclusions: [''],
    itinerary: [{ day: 'Day 01', title: '', summary: '', highlight: '' }],
    sortOrder: defaultOrder,
  };
}

function makeSnapshot(plan: ManagedDestination): TripFormSnapshot {
  return {
    plan: {
      ...plan,
      itinerary: plan.itinerary.map((d) => ({ ...d })),
    },
    idealForText: plan.idealFor.join(', '),
    highlights: plan.highlights.length ? [...plan.highlights] : [''],
    inclusions: plan.inclusions.length ? [...plan.inclusions] : [''],
    exclusions: plan.exclusions.length ? [...plan.exclusions] : [''],
  };
}

function serializeSnapshot(s: TripFormSnapshot): string {
  return JSON.stringify({
    ...s.plan,
    name: s.plan.name.trim(),
    slug: s.plan.slug.trim(),
    regionLabel: s.plan.regionLabel.trim(),
    country: s.plan.country.trim(),
    eyebrow: s.plan.eyebrow.trim(),
    tagline: s.plan.tagline.trim(),
    duration: s.plan.duration.trim(),
    priceFrom: s.plan.priceFrom.trim(),
    priceNote: s.plan.priceNote.trim(),
    bestSeason: s.plan.bestSeason.trim(),
    visaStatus: s.plan.visaStatus.trim(),
    image: s.plan.image.trim(),
    imageAlt: s.plan.imageAlt.trim(),
    editorialIntro: s.plan.editorialIntro.trim(),
    idealForText: s.idealForText
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .join(','),
    highlights: s.highlights.map((x) => x.trim()).filter(Boolean),
    inclusions: s.inclusions.map((x) => x.trim()).filter(Boolean),
    exclusions: s.exclusions.map((x) => x.trim()).filter(Boolean),
    itinerary: s.plan.itinerary.map((d) => ({
      day: d.day.trim(),
      title: d.title.trim(),
      summary: d.summary.trim(),
      highlight: d.highlight.trim(),
    })),
  });
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-red-600">{message}</p>;
}

function StringListEditor({
  title,
  hint,
  items,
  placeholder,
  tone,
  errorPrefix,
  fieldErrors,
  onClearError,
  onAutoCorrect,
  onChange,
}: {
  title: string;
  hint: string;
  items: string[];
  placeholder: string;
  tone: 'amber' | 'emerald' | 'slate';
  errorPrefix: string;
  fieldErrors: Record<string, string>;
  onClearError: (key: string) => void;
  onAutoCorrect: (value: string, apply: (next: string) => void) => void;
  onChange: (next: string[]) => void;
}) {
  const dotClass =
    tone === 'amber'
      ? 'bg-amber-500'
      : tone === 'emerald'
      ? 'bg-emerald-600'
      : 'bg-ink-muted';

  const clearListErrors = () => {
    onClearError(errorPrefix);
    items.forEach((_, i) => onClearError(`${errorPrefix}.${i}`));
  };

  const updateAt = (idx: number, val: string) => {
    onClearError(`${errorPrefix}.${idx}`);
    onClearError(errorPrefix);
    onChange(items.map((item, i) => (i === idx ? val : item)));
  };

  const removeAt = (idx: number) => {
    clearListErrors();
    if (items.length <= 1) {
      onChange(['']);
      return;
    }
    onChange(items.filter((_, i) => i !== idx));
  };

  const addItem = () => {
    onChange([...items, '']);
  };

  return (
    <div className="rounded-2xl border border-teal-950/10 bg-canvas-soft/60 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-teal-950">{title}</h5>
          <p className="text-[11px] text-ink-muted">{hint}</p>
        </div>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full border border-teal-950/15 bg-white px-3 text-[11px] font-bold text-teal-800 hover:border-teal-600 active:scale-[0.96] cursor-pointer"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          Add
        </button>
      </div>
      <FieldError message={fieldErrors[errorPrefix]} />

      <div className="space-y-2">
        {items.map((val, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
              <input
                type="text"
                spellCheck
                autoCorrect="on"
                value={val}
                onChange={(e) => updateAt(idx, e.target.value)}
                onBlur={() => onAutoCorrect(val, (corrected) => updateAt(idx, corrected))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addItem();
                  }
                }}
                placeholder={placeholder}
                className="min-h-[40px] flex-1 rounded-xl border border-teal-950/12 bg-white px-3 text-xs sm:text-sm text-ink placeholder:text-ink-muted/65 outline-none focus:border-teal-600"
              />
              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label={`Remove item ${idx + 1} from ${title}`}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-teal-950/10 bg-white text-ink-muted hover:border-red-200 hover:text-red-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <SpellCheckHint
              value={val}
              onApply={(corrected) => updateAt(idx, corrected)}
              className="pl-4"
            />
            <FieldError message={fieldErrors[`${errorPrefix}.${idx}`]} />
          </div>
        ))}
      </div>
    </div>
  );
}

interface Props {
  initialPlan: ManagedDestination | null;
  defaultSortOrder?: number;
}

export default function AdminTripEditor({ initialPlan, defaultSortOrder = 1 }: Props) {
  const router = useRouter();
  const guard = useUnsavedChanges();
  const isNew = initialPlan === null;
  const draftStorageKey = draftKeyTrip(isNew ? 'new' : initialPlan.slug);

  const [baseline, setBaseline] = useState<TripFormSnapshot>(() =>
    makeSnapshot(initialPlan ?? emptyPlan(defaultSortOrder))
  );
  const [plan, setPlan] = useState<ManagedDestination>(baseline.plan);
  const [idealForText, setIdealForText] = useState(baseline.idealForText);
  const [highlights, setHighlights] = useState<string[]>(baseline.highlights);
  const [inclusions, setInclusions] = useState<string[]>(baseline.inclusions);
  const [exclusions, setExclusions] = useState<string[]>(baseline.exclusions);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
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

  // Instant upload preview state
  const [uploading, setUploading] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Draft banner
  const [availableDraft, setAvailableDraft] = useState<{
    data: TripFormSnapshot;
    savedAt: string;
  } | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  const currentSnapshot: TripFormSnapshot = useMemo(
    () => ({
      plan,
      idealForText,
      highlights,
      inclusions,
      exclusions,
    }),
    [plan, idealForText, highlights, inclusions, exclusions]
  );

  const isDirty = useMemo(
    () => serializeSnapshot(currentSnapshot) !== serializeSnapshot(baseline),
    [currentSnapshot, baseline]
  );

  // Clean up object URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  // Check for saved localStorage draft on mount
  useEffect(() => {
    const draft = readDraft<TripFormSnapshot>(draftStorageKey);
    if (draft && draft.data?.plan) {
      if (serializeSnapshot(draft.data) !== serializeSnapshot(baseline)) {
        setAvailableDraft(draft);
      } else {
        removeDraft(draftStorageKey);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftStorageKey]);

  const applySnapshot = (snap: TripFormSnapshot) => {
    setPlan({
      ...snap.plan,
      itinerary: snap.plan.itinerary.map((d) => ({ ...d })),
    });
    setIdealForText(snap.idealForText);
    setHighlights([...snap.highlights]);
    setInclusions([...snap.inclusions]);
    setExclusions([...snap.exclusions]);
    setFieldErrors({});
    setPreviewBroken(false);
  };

  const restoreDraft = () => {
    if (!availableDraft) return;
    applySnapshot(availableDraft.data);
    setDraftSavedAt(availableDraft.savedAt);
    setAvailableDraft(null);
    setNotice('Draft restored. Review your changes and click Save when ready.');
  };

  const discardStoredDraft = () => {
    removeDraft(draftStorageKey);
    setAvailableDraft(null);
    setDraftSavedAt(null);
    setNotice('Saved draft discarded.');
  };

  const saveDraftNow = useCallback(() => {
    const saved = writeDraft(draftStorageKey, currentSnapshot);
    if (saved) {
      setDraftSavedAt(saved.savedAt);
      setAvailableDraft(null);
      setNotice('Saved to draft locally. You can safely come back later.');
    }
  }, [draftStorageKey, currentSnapshot]);

  const revertToBaseline = useCallback(() => {
    applySnapshot(baseline);
    removeDraft(draftStorageKey);
    setDraftSavedAt(null);
    setAvailableDraft(null);
    setError(null);
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
      setLocalPreviewUrl(null);
    }
  }, [baseline, draftStorageKey, localPreviewUrl]);

  // Register dirty state with UnsavedChangesGuard
  useEffect(() => {
    if (!guard) return;
    guard.register({
      isDirty,
      label: plan.name.trim() || (isNew ? 'New Trip Plan' : 'Trip Plan'),
      onSaveDraft: () => {
        writeDraft(draftStorageKey, currentSnapshot);
      },
      onDiscard: () => {
        removeDraft(draftStorageKey);
      },
    });
  }, [guard, isDirty, plan.name, isNew, draftStorageKey, currentSnapshot]);

  useEffect(() => {
    return () => {
      guard?.register(null);
    };
  }, [guard]);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleUploadImage = async (file: File) => {
    setError(null);
    setNotice(null);
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please choose a PNG, JPG, or WebP photo.');
      return;
    }
    if (file.size === 0 || file.size > 15 * 1024 * 1024) {
      setError('Photo must be smaller than 15 MB.');
      return;
    }

    // Show instant local preview right away!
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
        setError(data.error ?? 'Image upload failed.');
        URL.revokeObjectURL(instantUrl);
        setLocalPreviewUrl(null);
        return;
      }
      setPlan((prev) => ({ ...prev, image: data.url! }));
      clearFieldError('image');
      URL.revokeObjectURL(instantUrl);
      setLocalPreviewUrl(null);
      setNotice(
        compressed.wasCompressed
          ? `Photo uploaded & auto-compressed (${formatFileSize(compressed.originalBytes)} → ${formatFileSize(compressed.compressedBytes)}).`
          : 'Photo uploaded successfully.'
      );
    } catch {
      setError('Network error uploading photo.');
      URL.revokeObjectURL(instantUrl);
      setLocalPreviewUrl(null);
    } finally {
      setUploading(false);
    }
  };

  const updateDay = (idx: number, patch: Partial<ItineraryDay>) => {
    setPlan((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((d, i) => (i === idx ? { ...d, ...patch } : d)),
    }));
    Object.keys(patch).forEach((k) => clearFieldError(`itinerary.${idx}.${k}`));
  };

  const clearItineraryErrors = () => {
    setFieldErrors((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith('itinerary.')) next[k] = v;
      }
      return next;
    });
  };

  const moveDay = (idx: number, dir: -1 | 1) => {
    clearItineraryErrors();
    setPlan((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.itinerary.length) return prev;
      const next = [...prev.itinerary];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, itinerary: next };
    });
  };

  const duplicateDay = (idx: number) => {
    clearItineraryErrors();
    setPlan((prev) => {
      const copy = { ...prev.itinerary[idx] };
      const next = [...prev.itinerary];
      next.splice(idx + 1, 0, {
        ...copy,
        day: `Day ${String(idx + 2).padStart(2, '0')}`,
      });
      return { ...prev, itinerary: next };
    });
  };

  const mapListIndices = (raw: string[]) =>
    raw.reduce<number[]>((acc, s, idx) => {
      if (s.trim().length > 0) acc.push(idx);
      return acc;
    }, []);

  const mapIssuesToFields = (
    issues: { path: PropertyKey[]; message: string }[],
    listIndexMaps: Record<string, number[]>
  ) => {
    const nextErrors: Record<string, string> = {};
    for (const issue of issues) {
      const pathParts = [...issue.path];
      if (
        typeof pathParts[0] === 'string' &&
        typeof pathParts[1] === 'number' &&
        listIndexMaps[pathParts[0]]
      ) {
        pathParts[1] = listIndexMaps[pathParts[0]][pathParts[1]] ?? pathParts[1];
      }
      const key = pathParts.map(String).join('.');
      if (!nextErrors[key]) nextErrors[key] = issue.message;
    }
    return nextErrors;
  };

  const submitSave = useCallback(async () => {
    if (!isDirty || saving || uploading) return;
    setError(null);
    setNotice(null);

    const candidate = {
      slug: plan.slug.trim(),
      name: plan.name,
      regionLabel: plan.regionLabel,
      country: plan.country,
      category: plan.category,
      featured: Boolean(plan.featured),
      eyebrow: plan.eyebrow || 'Popular Trip',
      tagline: plan.tagline,
      duration: plan.duration,
      priceFrom: plan.priceFrom,
      priceNote: plan.priceNote,
      bestSeason: plan.bestSeason,
      visaStatus: plan.visaStatus,
      idealFor: idealForText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: plan.image,
      imageAlt: plan.imageAlt.trim() || (plan.name.trim() ? `${plan.name.trim()} tour photo` : ''),
      editorialIntro: plan.editorialIntro,
      highlights: highlights.map((s) => s.trim()).filter(Boolean),
      inclusions: inclusions.map((s) => s.trim()).filter(Boolean),
      exclusions: exclusions.map((s) => s.trim()).filter(Boolean),
      itinerary: plan.itinerary.map((d, idx) => ({
        day: d.day.trim() || `Day ${String(idx + 1).padStart(2, '0')}`,
        title: d.title.trim(),
        summary: d.summary.trim(),
        highlight: d.highlight.trim(),
      })),
      sortOrder: Number.isFinite(plan.sortOrder) ? plan.sortOrder : 0,
    };

    const listIndexMaps = {
      highlights: mapListIndices(highlights),
      inclusions: mapListIndices(inclusions),
      exclusions: mapListIndices(exclusions),
    };

    const parsed = destinationInputSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors = mapIssuesToFields(parsed.error.issues, listIndexMaps);
      setFieldErrors(nextErrors);
      setError(`Please fix ${Object.keys(nextErrors).length} highlighted field(s) before saving.`);
      return;
    }

    setFieldErrors({});
    setSaving(true);

    try {
      const targetSlug = parsed.data.slug;
      const url = isNew
        ? '/api/admin/destinations'
        : `/api/admin/destinations/${encodeURIComponent(targetSlug)}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json().catch(() => ({}))) as {
        item?: ManagedDestination;
        error?: string;
        issues?: { path: (string | number)[]; message: string }[];
      };
      if (!res.ok || !data.item) {
        if (data.issues?.length) {
          setFieldErrors(mapIssuesToFields(data.issues, listIndexMaps));
        }
        setError(data.error ?? 'Failed to save trip plan.');
        return;
      }

      removeDraft(draftStorageKey);
      setDraftSavedAt(null);
      setAvailableDraft(null);
      const savedSnap = makeSnapshot(data.item);
      setBaseline(savedSnap);
      applySnapshot(savedSnap);
      setNotice(`Saved "${data.item.name}" live at /destinations/${data.item.slug}.`);

      if (isNew) {
        guard?.register(null);
        router.replace(`/admin/trips/${encodeURIComponent(data.item.slug)}`);
      } else {
        router.refresh();
      }
    } catch {
      setError('Network error saving trip plan.');
    } finally {
      setSaving(false);
    }
  }, [
    isDirty,
    saving,
    uploading,
    plan,
    idealForText,
    highlights,
    inclusions,
    exclusions,
    isNew,
    draftStorageKey,
    guard,
    router,
  ]);

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (isDirty && !saving && !uploading) {
          submitSave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDirty, saving, uploading, submitSave]);

  const previewSlug = plan.slug.trim() || slugifyPlanName(plan.name) || 'your-trip';
  const activePreviewImg = localPreviewUrl || plan.image;
  const idealTags = idealForText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 pb-28">
      {/* Top Breadcrumb + Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-muted">
            <button
              type="button"
              onClick={() =>
                guard ? guard.back('/admin/trips') : router.push('/admin/trips')
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-teal-950/15 bg-white px-3 py-1.5 text-teal-950 hover:border-teal-600 transition active:scale-[0.97] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Trips
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-teal-700 font-bold truncate max-w-[220px]">
              {isNew ? 'New Trip Plan' : plan.name || initialPlan.slug}
            </span>
          </div>
          <div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
              {isNew ? 'Add New Trip Plan' : `Edit: ${plan.name}`}
            </h1>
            <p className="text-xs text-ink-muted mt-0.5">
              Live URL:{' '}
              <span className="font-mono font-semibold text-teal-700">
                /destinations/{previewSlug}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isNew && (
            <a
              href={`/destinations/${encodeURIComponent(plan.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-dark !min-h-[40px] !px-4 !py-2 !text-xs active:scale-[0.97]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View Live Page
            </a>
          )}
          <button
            type="button"
            disabled={!isDirty || saving}
            onClick={saveDraftNow}
            className="btn-outline-dark !min-h-[40px] !px-4 !py-2 !text-xs disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.97]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            Save Draft
          </button>
        </div>
      </div>

      {/* Restorable Draft Banner */}
      {availableDraft && (
        <div className="crossfade-in flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <FileEdit className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-bold">You have an unsaved draft</p>
              <p className="text-xs text-amber-900/80">
                Saved locally on {formatDraftTime(availableDraft.savedAt)}. Restore it to continue editing.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={restoreDraft}
              className="btn-amber !min-h-[38px] !px-4 !py-1.5 !text-xs"
            >
              Restore Draft
            </button>
            <button
              type="button"
              onClick={discardStoredDraft}
              className="btn-outline-dark !min-h-[38px] !px-4 !py-1.5 !text-xs"
            >
              Discard Draft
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
          <span>{notice}</span>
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
            {autoFixToast.fixes.length > 2 ? ` (+${autoFixToast.fixes.length - 2} more)` : ''}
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
        className="space-y-6"
      >
        {/* Section 1: Basic Details */}
        <div className="rounded-3xl border border-teal-950/10 bg-white p-5 sm:p-7 shadow-card space-y-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
              1. Basic Details
            </h2>
            <p className="text-xs text-ink-muted">Leave URL Slug blank to auto-generate it from the Plan Name.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="plan-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Plan Name *
              </label>
              <input
                id="plan-name"
                type="text"
                spellCheck
                autoCorrect="on"
                value={plan.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setPlan((prev) => ({ ...prev, name }));
                  clearFieldError('name');
                  clearFieldError('slug');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.name, (corrected) =>
                    setPlan((prev) => ({ ...prev, name: corrected }))
                  )
                }
                placeholder="e.g. Vietnam Highlights"
                className={INPUT_CLASS}
              />
              <SpellCheckHint
                value={plan.name}
                onApply={(corrected) => setPlan((prev) => ({ ...prev, name: corrected }))}
              />
              <FieldError message={fieldErrors.name} />
            </div>

            <div>
              <label htmlFor="plan-slug" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                URL Slug <span className="font-normal normal-case text-ink-muted">(auto if empty)</span>
              </label>
              <input
                id="plan-slug"
                type="text"
                disabled={!isNew}
                value={plan.slug}
                onChange={(e) => {
                  setPlan((prev) => ({
                    ...prev,
                    slug: e.target.value.toLowerCase().replace(/\s+/g, '-'),
                  }));
                  clearFieldError('slug');
                }}
                placeholder={slugifyPlanName(plan.name) || 'vietnam-highlights'}
                className={`${INPUT_CLASS} font-mono text-xs disabled:opacity-60`}
              />
              <FieldError message={fieldErrors.slug} />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Category *
              </span>
              <AnimatedDropdown
                value={plan.category}
                onValueChange={(val) =>
                  setPlan((prev) => ({
                    ...prev,
                    category: val as 'domestic' | 'international',
                    country: val === 'domestic' && !prev.country ? 'India' : prev.country,
                  }))
                }
                options={[
                  { value: 'domestic', label: 'India (Domestic)' },
                  { value: 'international', label: 'Abroad (International)' },
                ]}
              />
            </div>

            <div>
              <label htmlFor="plan-country" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Country *
              </label>
              <input
                id="plan-country"
                type="text"
                spellCheck
                autoCorrect="on"
                value={plan.country}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, country: e.target.value }));
                  clearFieldError('country');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.country, (corrected) =>
                    setPlan((prev) => ({ ...prev, country: corrected }))
                  )
                }
                placeholder="e.g. India, Thailand, UAE"
                className={INPUT_CLASS}
              />
              <SpellCheckHint
                value={plan.country}
                onApply={(corrected) => setPlan((prev) => ({ ...prev, country: corrected }))}
              />
              <FieldError message={fieldErrors.country} />
            </div>

            <div>
              <label htmlFor="plan-region" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Region Label *
              </label>
              <input
                id="plan-region"
                type="text"
                spellCheck
                autoCorrect="on"
                value={plan.regionLabel}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, regionLabel: e.target.value }));
                  clearFieldError('regionLabel');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.regionLabel, (corrected) =>
                    setPlan((prev) => ({ ...prev, regionLabel: corrected }))
                  )
                }
                placeholder="e.g. Himachal Highlands"
                className={INPUT_CLASS}
              />
              <SpellCheckHint
                value={plan.regionLabel}
                onApply={(corrected) => setPlan((prev) => ({ ...prev, regionLabel: corrected }))}
              />
              <FieldError message={fieldErrors.regionLabel} />
            </div>

            <div>
              <label htmlFor="plan-duration" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Duration *
              </label>
              <input
                id="plan-duration"
                type="text"
                value={plan.duration}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, duration: e.target.value }));
                  clearFieldError('duration');
                }}
                placeholder="e.g. 5 Nights / 6 Days"
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.duration} />
            </div>
          </div>
        </div>

        {/* Section 2: Pricing & Travel Info */}
        <div className="rounded-3xl border border-teal-950/10 bg-white p-5 sm:p-7 shadow-card space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
            2. Pricing &amp; Travel Info
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="plan-price" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Starting Price *
              </label>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-teal-50 text-teal-700"
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                </span>
                <input
                  id="plan-price"
                  type="text"
                  inputMode="numeric"
                  value={stripRupeePrefix(plan.priceFrom)}
                  onChange={(e) => {
                    const bare = stripRupeePrefix(e.target.value);
                    setPlan((prev) => ({ ...prev, priceFrom: ensureRupeePrefix(bare) }));
                    clearFieldError('priceFrom');
                  }}
                  onBlur={() => {
                    const formatted = formatIndianPriceNumber(plan.priceFrom);
                    setPlan((prev) => ({ ...prev, priceFrom: ensureRupeePrefix(formatted) }));
                  }}
                  placeholder="24,999"
                  className={`${INPUT_CLASS} pl-12 font-bold`}
                />
              </div>
              <p className="mt-1 text-[11px] text-ink-muted">
                ₹ is added automatically — just type the amount.
              </p>
              <FieldError message={fieldErrors.priceFrom} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="plan-price-note" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Price Note *
              </label>
              <input
                id="plan-price-note"
                type="text"
                spellCheck
                autoCorrect="on"
                value={plan.priceNote}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, priceNote: e.target.value }));
                  clearFieldError('priceNote');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.priceNote, (corrected) =>
                    setPlan((prev) => ({ ...prev, priceNote: corrected }))
                  )
                }
                placeholder="e.g. per person • Ex-Chandigarh / Delhi (Flights optional)"
                className={INPUT_CLASS}
              />
              <SpellCheckHint
                value={plan.priceNote}
                onApply={(corrected) => setPlan((prev) => ({ ...prev, priceNote: corrected }))}
              />
              <FieldError message={fieldErrors.priceNote} />
            </div>

            <div>
              <label htmlFor="plan-season" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Best Season *
              </label>
              <input
                id="plan-season"
                type="text"
                spellCheck
                autoCorrect="on"
                value={plan.bestSeason}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, bestSeason: e.target.value }));
                  clearFieldError('bestSeason');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.bestSeason, (corrected) =>
                    setPlan((prev) => ({ ...prev, bestSeason: corrected }))
                  )
                }
                placeholder="e.g. Oct – Jun (Snow: Dec – Feb)"
                className={INPUT_CLASS}
              />
              <SpellCheckHint
                value={plan.bestSeason}
                onApply={(corrected) => setPlan((prev) => ({ ...prev, bestSeason: corrected }))}
              />
              <FieldError message={fieldErrors.bestSeason} />
            </div>

            <div>
              <label htmlFor="plan-visa" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Visa Status *
              </label>
              <input
                id="plan-visa"
                type="text"
                spellCheck
                autoCorrect="on"
                value={plan.visaStatus}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, visaStatus: e.target.value }));
                  clearFieldError('visaStatus');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.visaStatus, (corrected) =>
                    setPlan((prev) => ({ ...prev, visaStatus: corrected }))
                  )
                }
                placeholder="e.g. Domestic • No Visa Needed"
                className={INPUT_CLASS}
              />
              <SpellCheckHint
                value={plan.visaStatus}
                onApply={(corrected) => setPlan((prev) => ({ ...prev, visaStatus: corrected }))}
              />
              <FieldError message={fieldErrors.visaStatus} />
            </div>

            <div>
              <label htmlFor="plan-order" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Display Order
              </label>
              <input
                id="plan-order"
                type="number"
                min={0}
                max={9999}
                value={plan.sortOrder}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, sortOrder: Number(e.target.value) }));
                  clearFieldError('sortOrder');
                }}
                placeholder="1"
                className={INPUT_CLASS}
              />
              <FieldError message={fieldErrors.sortOrder} />
            </div>

            <div>
              <label htmlFor="plan-eyebrow" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Small Badge Label
              </label>
              <input
                id="plan-eyebrow"
                type="text"
                spellCheck
                autoCorrect="on"
                value={plan.eyebrow}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, eyebrow: e.target.value }));
                  clearFieldError('eyebrow');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.eyebrow, (corrected) =>
                    setPlan((prev) => ({ ...prev, eyebrow: corrected }))
                  )
                }
                placeholder="e.g. Most Popular Trip"
                className={INPUT_CLASS}
              />
              <SpellCheckHint
                value={plan.eyebrow}
                onApply={(corrected) => setPlan((prev) => ({ ...prev, eyebrow: corrected }))}
              />
              <FieldError message={fieldErrors.eyebrow} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="plan-ideal" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Good For <span className="font-normal normal-case text-ink-muted">(comma separated)</span>
              </label>
              <input
                id="plan-ideal"
                type="text"
                spellCheck
                autoCorrect="on"
                value={idealForText}
                onChange={(e) => setIdealForText(e.target.value)}
                onBlur={() => runAutoCorrect(idealForText, setIdealForText)}
                placeholder="e.g. Families, Honeymoon, Snow Seekers, Groups"
                className={INPUT_CLASS}
              />
              <SpellCheckHint value={idealForText} onApply={setIdealForText} />
              {idealTags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {idealTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-teal-50 border border-teal-600/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Cover Photo with Instant Preview & Drag-and-Drop */}
        <div className="rounded-3xl border border-teal-950/10 bg-white p-5 sm:p-7 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
              3. Cover Photo
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-teal-950 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(plan.featured)}
                onChange={(e) =>
                  setPlan((prev) => ({ ...prev, featured: e.target.checked }))
                }
                className="h-4 w-4 accent-teal-600"
              />
              Show as Featured Trip
            </label>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUploadImage(f);
              e.target.value = '';
            }}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Live Card Preview */}
            <div className="lg:col-span-5">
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
                  if (f) handleUploadImage(f);
                }}
                className={`group relative overflow-hidden rounded-2xl border-2 border-dashed transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  dragActive
                    ? 'border-teal-600 bg-teal-50/70'
                    : fieldErrors.image
                    ? 'border-red-300 bg-red-50/40'
                    : 'border-teal-950/15 bg-canvas hover:border-teal-600/50'
                }`}
              >
                {activePreviewImg && !previewBroken ? (
                  <div className="relative aspect-[4/3] w-full bg-teal-950/10">
                    <img
                      src={activePreviewImg}
                      alt={plan.imageAlt || plan.name || 'Trip preview'}
                      onError={() => setPreviewBroken(true)}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-teal-950/65 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300 truncate">
                          {plan.duration || 'Duration'}
                        </p>
                        <p className="font-editorial text-xl font-medium truncate">
                          {plan.name || 'Trip Name'}
                        </p>
                        {plan.priceFrom && (
                          <p className="text-xs font-bold text-white/90">
                            {ensureRupeePrefix(plan.priceFrom)}{' '}
                            <span className="font-normal text-white/70">/ person</span>
                          </p>
                        )}
                      </div>
                      <span className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold text-teal-950 shadow-md backdrop-blur-md">
                        <Upload className="h-3 w-3" aria-hidden="true" />
                        Replace
                      </span>
                    </div>

                    {uploading && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-teal-950/55 backdrop-blur-sm text-white">
                        <Loader2 className="h-6 w-6 animate-spin text-amber-400" aria-hidden="true" />
                        <span className="text-xs font-bold">Compressing &amp; uploading...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 p-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-600/15">
                      <ImagePlus className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-bold text-teal-950">
                      {previewBroken ? 'Could not load image URL' : 'Click or drop a cover photo'}
                    </p>
                    <p className="text-xs text-ink-muted">
                      PNG, JPG or WebP • Auto-compressed under 1 MB
                    </p>
                  </div>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-ink-muted">
                Live preview shows how your photo crops on destination cards.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-outline-dark !min-h-[42px] !px-4 !py-2 !text-xs disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {activePreviewImg ? 'Change Cover Photo' : 'Upload Cover Photo'}
                    </>
                  )}
                </button>
                {plan.image && !uploading && (
                  <button
                    type="button"
                    onClick={() => {
                      setPlan((prev) => ({ ...prev, image: '' }));
                      setPreviewBroken(false);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear Photo
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="plan-image" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Image Path or URL *
                </label>
                <input
                  id="plan-image"
                  type="text"
                  value={plan.image}
                  onChange={(e) => {
                    setPlan((prev) => ({ ...prev, image: e.target.value }));
                    setPreviewBroken(false);
                    clearFieldError('image');
                  }}
                  placeholder="/images/manali.jpg or https://..."
                  className={`${INPUT_CLASS} font-mono text-xs`}
                />
                <FieldError message={fieldErrors.image} />
              </div>

              <div>
                <label htmlFor="plan-image-alt" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Photo Description <span className="font-normal normal-case text-ink-muted">(auto if empty)</span>
                </label>
                <input
                  id="plan-image-alt"
                  type="text"
                  value={plan.imageAlt}
                  onChange={(e) => {
                    setPlan((prev) => ({ ...prev, imageAlt: e.target.value }));
                    clearFieldError('imageAlt');
                  }}
                  placeholder="e.g. Snow-capped Himalayan peaks and pine forests in Manali"
                  className={INPUT_CLASS}
                />
                <FieldError message={fieldErrors.imageAlt} />
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Trip Description & Lists */}
        <div className="rounded-3xl border border-teal-950/10 bg-white p-5 sm:p-7 shadow-card space-y-5">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
            4. Trip Description &amp; Lists
          </h2>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label htmlFor="plan-tagline" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Short Tagline *
              </label>
              <input
                id="plan-tagline"
                type="text"
                spellCheck
                autoCorrect="on"
                value={plan.tagline}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, tagline: e.target.value }));
                  clearFieldError('tagline');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.tagline, (corrected) =>
                    setPlan((prev) => ({ ...prev, tagline: corrected }))
                  )
                }
                placeholder="e.g. Snowy valleys, pine roads & private mountain stays."
                className={INPUT_CLASS}
              />
              <SpellCheckHint
                value={plan.tagline}
                onApply={(corrected) => setPlan((prev) => ({ ...prev, tagline: corrected }))}
              />
              <FieldError message={fieldErrors.tagline} />
            </div>

            <div>
              <label htmlFor="plan-intro" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                Trip Overview *
              </label>
              <textarea
                id="plan-intro"
                rows={4}
                spellCheck
                autoCorrect="on"
                value={plan.editorialIntro}
                onChange={(e) => {
                  setPlan((prev) => ({ ...prev, editorialIntro: e.target.value }));
                  clearFieldError('editorialIntro');
                }}
                onBlur={() =>
                  runAutoCorrect(plan.editorialIntro, (corrected) =>
                    setPlan((prev) => ({ ...prev, editorialIntro: corrected }))
                  )
                }
                placeholder="Describe the journey in 2–3 friendly sentences..."
                className="w-full rounded-xl border border-teal-950/15 bg-white p-3.5 text-sm text-ink placeholder:text-ink-muted/65 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 resize-y"
              />
              <SpellCheckHint
                value={plan.editorialIntro}
                onApply={(corrected) =>
                  setPlan((prev) => ({ ...prev, editorialIntro: corrected }))
                }
              />
              <FieldError message={fieldErrors.editorialIntro} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <StringListEditor
              title="Highlights"
              hint="Top experiences shown on the trip page (press Enter or Add)"
              items={highlights}
              placeholder="e.g. Solang Valley & Atal Tunnel snow excursion"
              tone="amber"
              errorPrefix="highlights"
              fieldErrors={fieldErrors}
              onClearError={clearFieldError}
              onAutoCorrect={runAutoCorrect}
              onChange={setHighlights}
            />
            <StringListEditor
              title="What's Included"
              hint="Hotels, meals, vehicles, tickets covered in the price"
              items={inclusions}
              placeholder="e.g. 6 nights in 3★/4★ hotels with breakfast & dinner"
              tone="emerald"
              errorPrefix="inclusions"
              fieldErrors={fieldErrors}
              onClearError={clearFieldError}
              onAutoCorrect={runAutoCorrect}
              onChange={setInclusions}
            />
            <StringListEditor
              title="Not Included"
              hint="Items billed separately like flights, GST, or personal expenses"
              items={exclusions}
              placeholder="e.g. Return airfare / train fare from home city"
              tone="slate"
              errorPrefix="exclusions"
              fieldErrors={fieldErrors}
              onClearError={clearFieldError}
              onAutoCorrect={runAutoCorrect}
              onChange={setExclusions}
            />
          </div>
        </div>

        {/* Section 5: Day-by-Day Plan */}
        <div className="rounded-3xl border border-teal-950/10 bg-white p-5 sm:p-7 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
                5. Day-by-Day Plan ({plan.itinerary.length} days)
              </h2>
              <p className="text-xs text-ink-muted">Use arrows to reorder, or duplicate a day to save time.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setPlan((prev) => ({
                  ...prev,
                  itinerary: [
                    ...prev.itinerary,
                    {
                      day: `Day ${String(prev.itinerary.length + 1).padStart(2, '0')}`,
                      title: '',
                      summary: '',
                      highlight: '',
                    },
                  ],
                }))
              }
              className="btn-outline-dark !min-h-[38px] !px-4 !py-1.5 !text-xs"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Day
            </button>
          </div>
          <FieldError message={fieldErrors.itinerary} />

          <div className="space-y-4">
            {plan.itinerary.map((day, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-teal-950/10 bg-canvas-soft/45 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="grid flex-1 min-w-[220px] grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                        Day Label *
                      </label>
                      <input
                        type="text"
                        value={day.day}
                        onChange={(e) => updateDay(idx, { day: e.target.value })}
                        placeholder={`Day ${String(idx + 1).padStart(2, '0')}`}
                        className="min-h-[40px] w-full rounded-xl border border-teal-950/15 bg-white px-3 text-xs font-bold outline-none focus:border-teal-600"
                      />
                      <FieldError message={fieldErrors[`itinerary.${idx}.day`]} />
                    </div>
                    <div className="sm:col-span-9">
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                        Day Title *
                      </label>
                      <input
                        type="text"
                        spellCheck
                        autoCorrect="on"
                        value={day.title}
                        onChange={(e) => updateDay(idx, { title: e.target.value })}
                        onBlur={() =>
                          runAutoCorrect(day.title, (corrected) =>
                            updateDay(idx, { title: corrected })
                          )
                        }
                        placeholder="e.g. Arrival & Ascent to Shimla"
                        className="min-h-[40px] w-full rounded-xl border border-teal-950/15 bg-white px-3 text-sm font-semibold outline-none focus:border-teal-600"
                      />
                      <SpellCheckHint
                        value={day.title}
                        onApply={(corrected) => updateDay(idx, { title: corrected })}
                      />
                      <FieldError message={fieldErrors[`itinerary.${idx}.title`]} />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => duplicateDay(idx)}
                      title="Duplicate day"
                      aria-label={`Duplicate ${day.day}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-teal-950/15 bg-white text-ink-soft hover:border-teal-600 hover:text-teal-700 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDay(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${day.day} up`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-teal-950/15 bg-white disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDay(idx, 1)}
                      disabled={idx === plan.itinerary.length - 1}
                      aria-label={`Move ${day.day} down`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-teal-950/15 bg-white disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearItineraryErrors();
                        setPlan((prev) =>
                          prev.itinerary.length > 1
                            ? { ...prev, itinerary: prev.itinerary.filter((_, i) => i !== idx) }
                            : prev
                        );
                      }}
                      disabled={plan.itinerary.length <= 1}
                      aria-label={`Remove ${day.day}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 disabled:opacity-35 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Day Summary *
                  </label>
                  <textarea
                    rows={2}
                    spellCheck
                    autoCorrect="on"
                    value={day.summary}
                    onChange={(e) => updateDay(idx, { summary: e.target.value })}
                    onBlur={() =>
                      runAutoCorrect(day.summary, (corrected) =>
                        updateDay(idx, { summary: corrected })
                      )
                    }
                    placeholder="Describe pickup, drive, sightseeing, and evening plans..."
                    className="w-full rounded-xl border border-teal-950/15 bg-white p-3 text-sm outline-none focus:border-teal-600 resize-y"
                  />
                  <SpellCheckHint
                    value={day.summary}
                    onApply={(corrected) => updateDay(idx, { summary: corrected })}
                  />
                  <FieldError message={fieldErrors[`itinerary.${idx}.summary`]} />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Top Spot / Highlight *
                  </label>
                  <input
                    type="text"
                    spellCheck
                    autoCorrect="on"
                    value={day.highlight}
                    onChange={(e) => updateDay(idx, { highlight: e.target.value })}
                    onBlur={() =>
                      runAutoCorrect(day.highlight, (corrected) =>
                        updateDay(idx, { highlight: corrected })
                      )
                    }
                    placeholder="e.g. Sunset walk along Shimla Ridge"
                    className="min-h-[40px] w-full rounded-xl border border-teal-950/15 bg-white px-3 text-xs sm:text-sm outline-none focus:border-teal-600"
                  />
                  <SpellCheckHint
                    value={day.highlight}
                    onApply={(corrected) => updateDay(idx, { highlight: corrected })}
                  />
                  <FieldError message={fieldErrors[`itinerary.${idx}.highlight`]} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky Bottom Glass Action Bar */}
        <div className="fixed inset-x-0 bottom-4 z-40 px-3 sm:px-6 pointer-events-none">
          <div className="pointer-events-auto mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 rounded-full glass-panel px-4 py-2.5 sm:px-6 shadow-[0_24px_56px_-16px_rgba(4,32,34,0.3)]">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isDirty ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                }`}
                aria-hidden="true"
              />
              <span className="text-teal-950">
                {isDirty
                  ? 'Unsaved changes'
                  : draftSavedAt
                  ? 'Draft saved'
                  : 'All changes saved'}
              </span>
              <span className="hidden md:inline text-ink-muted font-normal">
                • Ctrl+S to save
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isDirty && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={revertToBaseline}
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
                  isNew ? 'Publish Trip Plan' : 'Save Changes'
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
