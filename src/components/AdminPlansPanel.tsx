'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import AnimatedDropdown from './AnimatedDropdown';
import ConfirmAlertDialog from './ConfirmAlertDialog';
import type { ManagedDestination } from '@/lib/content-store';
import type { ItineraryDay } from '@/data/destinations';
import { compressImageUnder1MB, formatFileSize } from '@/lib/compress-image';
import { destinationInputSchema, slugifyPlanName } from '@/lib/validation';

function emptyPlan(): ManagedDestination {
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
    sortOrder: 0,
  };
}

const INPUT_CLASS =
  'min-h-[44px] w-full rounded-xl border border-teal-950/15 bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted/65 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15';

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
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full border border-teal-950/15 bg-white px-3 text-[11px] font-bold text-teal-800 hover:border-teal-600 cursor-pointer"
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
                value={val}
                onChange={(e) => updateAt(idx, e.target.value)}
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
            <FieldError message={fieldErrors[`${errorPrefix}.${idx}`]} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminPlansPanel() {
  const [plans, setPlans] = useState<ManagedDestination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editing, setEditing] = useState<ManagedDestination | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [idealForText, setIdealForText] = useState('');
  const [highlights, setHighlights] = useState<string[]>(['']);
  const [inclusions, setInclusions] = useState<string[]>(['']);
  const [exclusions, setExclusions] = useState<string[]>(['']);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/destinations', { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as {
        items?: ManagedDestination[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Failed to load trip plans.');
        return;
      }
      setPlans(data.items ?? []);
    } catch {
      setError('Network error loading trip plans.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const openEditor = (plan: ManagedDestination | null) => {
    setError(null);
    setNotice(null);
    setFieldErrors({});
    if (!plan) {
      const fresh = emptyPlan();
      fresh.sortOrder = plans.length + 1;
      setEditing(fresh);
      setIsNew(true);
      setIdealForText(fresh.idealFor.join(', '));
      setHighlights(['']);
      setInclusions(['']);
      setExclusions(['']);
      return;
    }
    setEditing({
      ...plan,
      itinerary: plan.itinerary.map((d) => ({ ...d })),
    });
    setIsNew(false);
    setIdealForText(plan.idealFor.join(', '));
    setHighlights(plan.highlights.length ? [...plan.highlights] : ['']);
    setInclusions(plan.inclusions.length ? [...plan.inclusions] : ['']);
    setExclusions(plan.exclusions.length ? [...plan.exclusions] : ['']);
  };

  const handleUploadImage = async (file: File) => {
    setError(null);
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please choose a PNG, JPG, or WebP photo.');
      return;
    }
    if (file.size === 0 || file.size > 15 * 1024 * 1024) {
      setError('Photo must be smaller than 15 MB.');
      return;
    }
    setUploading(true);
    try {
      const compressed = await compressImageUnder1MB(file);
      const fd = new FormData();
      fd.append('file', compressed.file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? 'Image upload failed.');
        return;
      }
      setEditing((prev) => (prev ? { ...prev, image: data.url! } : prev));
      clearFieldError('image');
      setNotice(
        compressed.wasCompressed
          ? `Photo uploaded & auto-compressed (${formatFileSize(compressed.originalBytes)} → ${formatFileSize(compressed.compressedBytes)}).`
          : 'Photo uploaded successfully.'
      );
    } catch {
      setError('Network error uploading photo.');
    } finally {
      setUploading(false);
    }
  };

  const updateDay = (idx: number, patch: Partial<ItineraryDay>) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const next = prev.itinerary.map((d, i) => (i === idx ? { ...d, ...patch } : d));
      return { ...prev, itinerary: next };
    });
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
    setEditing((prev) => {
      if (!prev) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.itinerary.length) return prev;
      const next = [...prev.itinerary];
      [next[idx], next[target]] = [next[target], next[idx]];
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    setNotice(null);

    const candidate = {
      slug: editing.slug.trim(), // empty allowed -> auto-generated by Zod transform!
      name: editing.name,
      regionLabel: editing.regionLabel,
      country: editing.country,
      category: editing.category,
      featured: Boolean(editing.featured),
      eyebrow: editing.eyebrow || 'Popular Trip',
      tagline: editing.tagline,
      duration: editing.duration,
      priceFrom: editing.priceFrom,
      priceNote: editing.priceNote,
      bestSeason: editing.bestSeason,
      visaStatus: editing.visaStatus,
      idealFor: idealForText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: editing.image,
      imageAlt: editing.imageAlt.trim() || (editing.name.trim() ? `${editing.name.trim()} tour photo` : ''),
      editorialIntro: editing.editorialIntro,
      highlights: highlights.map((s) => s.trim()).filter(Boolean),
      inclusions: inclusions.map((s) => s.trim()).filter(Boolean),
      exclusions: exclusions.map((s) => s.trim()).filter(Boolean),
      itinerary: editing.itinerary.map((d, idx) => ({
        day: d.day.trim() || `Day ${String(idx + 1).padStart(2, '0')}`,
        title: d.title.trim(),
        summary: d.summary.trim(),
        highlight: d.highlight.trim(),
      })),
      sortOrder: Number.isFinite(editing.sortOrder) ? editing.sortOrder : 0,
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
      setNotice(`Saved "${data.item.name}" at /destinations/${data.item.slug}.`);
      setEditing(null);
      await loadPlans();
    } catch {
      setError('Network error saving trip plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/destinations/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Failed to delete trip plan.');
        return;
      }
      setNotice('Trip plan deleted.');
      await loadPlans();
    } catch {
      setError('Network error deleting trip plan.');
    }
  };

  const previewSlug = editing ? editing.slug.trim() || slugifyPlanName(editing.name) || 'your-trip' : '';
  const idealTags = idealForText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
            Trip Plans &amp; Prices
          </h2>
          <p className="text-sm text-ink-muted">
            Add new holiday packages or edit prices, photos, inclusions, and day-by-day plans.
          </p>
        </div>
        <button type="button" onClick={() => openEditor(null)} className="btn-primary w-fit">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Trip Plan
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {notice}
        </div>
      )}

      {/* Structured Editor */}
      {editing && (
        <form
          onSubmit={handleSave}
          noValidate
          className="rounded-3xl border border-teal-950/15 bg-white p-5 sm:p-8 shadow-xl space-y-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-teal-950/10 pb-4">
            <div>
              <h3 className="font-editorial text-2xl sm:text-3xl text-teal-950">
                {isNew ? 'Add New Trip Plan' : `Edit: ${editing.name}`}
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Live URL preview:{' '}
                <span className="font-mono font-semibold text-teal-700">
                  /destinations/{previewSlug}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close editor"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-teal-950/15 hover:bg-canvas cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Section 1: Basic Details */}
          <div className="rounded-2xl border border-teal-950/8 bg-canvas p-5 space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
                1. Basic Details
              </h4>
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
                  value={editing.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setEditing((prev) => (prev ? { ...prev, name } : prev));
                    clearFieldError('name');
                    clearFieldError('slug');
                  }}
                  placeholder="e.g. Vietnam Highlights"
                  className={INPUT_CLASS}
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
                  value={editing.slug}
                  onChange={(e) => {
                    setEditing((prev) =>
                      prev ? { ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') } : prev
                    );
                    clearFieldError('slug');
                  }}
                  placeholder={slugifyPlanName(editing.name) || 'vietnam-highlights'}
                  className={`${INPUT_CLASS} font-mono text-xs disabled:opacity-60`}
                />
                <FieldError message={fieldErrors.slug} />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Category *
                </span>
                <AnimatedDropdown
                  value={editing.category}
                  onValueChange={(val) =>
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            category: val as 'domestic' | 'international',
                            country: val === 'domestic' && !prev.country ? 'India' : prev.country,
                          }
                        : prev
                    )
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
                  value={editing.country}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, country: e.target.value } : prev));
                    clearFieldError('country');
                  }}
                  placeholder="e.g. India, Thailand, UAE"
                  className={INPUT_CLASS}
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
                  value={editing.regionLabel}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, regionLabel: e.target.value } : prev));
                    clearFieldError('regionLabel');
                  }}
                  placeholder="e.g. Himachal Highlands"
                  className={INPUT_CLASS}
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
                  value={editing.duration}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, duration: e.target.value } : prev));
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
          <div className="rounded-2xl border border-teal-950/8 bg-canvas p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
              2. Pricing &amp; Travel Info
            </h4>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="plan-price" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Starting Price *
                </label>
                <input
                  id="plan-price"
                  type="text"
                  value={editing.priceFrom}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, priceFrom: e.target.value } : prev));
                    clearFieldError('priceFrom');
                  }}
                  placeholder="e.g. ₹24,999"
                  className={`${INPUT_CLASS} font-bold`}
                />
                <FieldError message={fieldErrors.priceFrom} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="plan-price-note" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Price Note *
                </label>
                <input
                  id="plan-price-note"
                  type="text"
                  value={editing.priceNote}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, priceNote: e.target.value } : prev));
                    clearFieldError('priceNote');
                  }}
                  placeholder="e.g. per person • Ex-Chandigarh / Delhi (Flights optional)"
                  className={INPUT_CLASS}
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
                  value={editing.bestSeason}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, bestSeason: e.target.value } : prev));
                    clearFieldError('bestSeason');
                  }}
                  placeholder="e.g. Oct – Jun (Snow: Dec – Feb)"
                  className={INPUT_CLASS}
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
                  value={editing.visaStatus}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, visaStatus: e.target.value } : prev));
                    clearFieldError('visaStatus');
                  }}
                  placeholder="e.g. Domestic • No Visa Needed"
                  className={INPUT_CLASS}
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
                  value={editing.sortOrder}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, sortOrder: Number(e.target.value) } : prev));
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
                  value={editing.eyebrow}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, eyebrow: e.target.value } : prev));
                    clearFieldError('eyebrow');
                  }}
                  placeholder="e.g. Most Popular Trip"
                  className={INPUT_CLASS}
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
                  value={idealForText}
                  onChange={(e) => setIdealForText(e.target.value)}
                  placeholder="e.g. Families, Honeymoon, Snow Seekers, Groups"
                  className={INPUT_CLASS}
                />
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

          {/* Section 3: Cover Photo */}
          <div className="rounded-2xl border border-teal-950/8 bg-canvas p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
                3. Cover Photo
              </h4>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-teal-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, featured: e.target.checked } : prev))
                  }
                  className="h-4 w-4 accent-teal-600"
                />
                Show as Featured Trip
              </label>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 items-start">
              <div className="sm:col-span-4">
                {editing.image ? (
                  <img
                    src={editing.image}
                    alt={editing.imageAlt || editing.name || 'Trip preview'}
                    className="aspect-[4/3] w-full rounded-2xl object-cover bg-teal-950/10"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-dashed border-teal-950/20 bg-white text-xs text-ink-muted">
                    Upload or paste a photo URL
                  </div>
                )}
              </div>

              <div className="sm:col-span-8 space-y-3.5">
                <label className="btn-outline-dark !min-h-[40px] !px-4 !py-2 !text-xs cursor-pointer w-fit">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploading ? 'Uploading...' : 'Upload Photo (Auto-compressed under 1 MB)'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadImage(f);
                    }}
                  />
                </label>

                <div>
                  <label htmlFor="plan-image" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Image Path or URL *
                  </label>
                  <input
                    id="plan-image"
                    type="text"
                    value={editing.image}
                    onChange={(e) => {
                      setEditing((prev) => (prev ? { ...prev, image: e.target.value } : prev));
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
                    value={editing.imageAlt}
                    onChange={(e) => {
                      setEditing((prev) => (prev ? { ...prev, imageAlt: e.target.value } : prev));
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

          {/* Section 4: Trip Description & Structured Lists */}
          <div className="rounded-2xl border border-teal-950/8 bg-canvas p-5 space-y-5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
              4. Trip Description &amp; Lists
            </h4>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label htmlFor="plan-tagline" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Short Tagline *
                </label>
                <input
                  id="plan-tagline"
                  type="text"
                  value={editing.tagline}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, tagline: e.target.value } : prev));
                    clearFieldError('tagline');
                  }}
                  placeholder="e.g. Snowy valleys, pine roads & private mountain stays."
                  className={INPUT_CLASS}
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
                  value={editing.editorialIntro}
                  onChange={(e) => {
                    setEditing((prev) => (prev ? { ...prev, editorialIntro: e.target.value } : prev));
                    clearFieldError('editorialIntro');
                  }}
                  placeholder="Describe the journey in 2–3 friendly sentences..."
                  className="w-full rounded-xl border border-teal-950/15 bg-white p-3.5 text-sm text-ink placeholder:text-ink-muted/65 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 resize-y"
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
                onChange={setExclusions}
              />
            </div>
          </div>

          {/* Section 5: Day-by-Day Plan */}
          <div className="rounded-2xl border border-teal-950/8 bg-canvas p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
                  5. Day-by-Day Plan ({editing.itinerary.length} days)
                </h4>
                <p className="text-xs text-ink-muted">Use arrows to reorder days.</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditing((prev) =>
                    prev
                      ? {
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
                        }
                      : prev
                  )
                }
                className="btn-outline-dark !min-h-[38px] !px-4 !py-1.5 !text-xs"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Day
              </button>
            </div>
            <FieldError message={fieldErrors.itinerary} />

            <div className="space-y-4">
              {editing.itinerary.map((day, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-teal-950/10 bg-white p-4 sm:p-5 space-y-3"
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
                          className="min-h-[40px] w-full rounded-xl border border-teal-950/15 bg-canvas px-3 text-xs font-bold outline-none focus:border-teal-600"
                        />
                        <FieldError message={fieldErrors[`itinerary.${idx}.day`]} />
                      </div>
                      <div className="sm:col-span-9">
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                          Day Title *
                        </label>
                        <input
                          type="text"
                          value={day.title}
                          onChange={(e) => updateDay(idx, { title: e.target.value })}
                          placeholder="e.g. Arrival & Ascent to Shimla"
                          className="min-h-[40px] w-full rounded-xl border border-teal-950/15 bg-canvas px-3 text-sm font-semibold outline-none focus:border-teal-600"
                        />
                        <FieldError message={fieldErrors[`itinerary.${idx}.title`]} />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveDay(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${day.day} up`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-teal-950/15 bg-canvas disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDay(idx, 1)}
                        disabled={idx === editing.itinerary.length - 1}
                        aria-label={`Move ${day.day} down`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-teal-950/15 bg-canvas disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          clearItineraryErrors();
                          setEditing((prev) =>
                            prev && prev.itinerary.length > 1
                              ? { ...prev, itinerary: prev.itinerary.filter((_, i) => i !== idx) }
                              : prev
                          );
                        }}
                        disabled={editing.itinerary.length <= 1}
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
                      value={day.summary}
                      onChange={(e) => updateDay(idx, { summary: e.target.value })}
                      placeholder="Describe pickup, drive, sightseeing, and evening plans..."
                      className="w-full rounded-xl border border-teal-950/15 bg-canvas p-3 text-sm outline-none focus:border-teal-600 resize-y"
                    />
                    <FieldError message={fieldErrors[`itinerary.${idx}.summary`]} />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                      Top Spot / Highlight *
                    </label>
                    <input
                      type="text"
                      value={day.highlight}
                      onChange={(e) => updateDay(idx, { highlight: e.target.value })}
                      placeholder="e.g. Sunset walk along Shimla Ridge"
                      className="min-h-[40px] w-full rounded-xl border border-teal-950/15 bg-canvas px-3 text-xs sm:text-sm outline-none focus:border-teal-600"
                    />
                    <FieldError message={fieldErrors[`itinerary.${idx}.highlight`]} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-teal-950/10">
            <p className="text-xs text-ink-muted">
              Changes go live on the public website immediately after saving.
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-dark">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Saving...
                  </>
                ) : (
                  'Save Trip Plan'
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Existing Plans Grid */}
      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-sm text-ink-muted shadow-card">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-teal-600" aria-hidden="true" />
          Loading trip plans...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.slug}
              className="overflow-hidden rounded-3xl border border-teal-950/10 bg-white shadow-card flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-teal-950/10">
                <img
                  src={plan.image}
                  alt={plan.imageAlt || plan.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-900">
                  {plan.category === 'domestic' ? 'India' : plan.country}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div className="space-y-1">
                  <h3 className="font-editorial text-2xl font-medium text-teal-950">{plan.name}</h3>
                  <p className="text-xs font-semibold text-teal-700">
                    {plan.duration} • {plan.itinerary.length} days
                  </p>
                  <p className="font-display text-lg font-bold text-amber-700">{plan.priceFrom}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-teal-950/8">
                  <button
                    type="button"
                    onClick={() => openEditor(plan)}
                    className="btn-outline-dark flex-1 !min-h-[38px] !px-3 !py-1.5 !text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <ConfirmAlertDialog
                    title={`Delete "${plan.name}"?`}
                    description={`This permanently removes the ${plan.name} trip plan (${plan.duration}) from the website and database. This action cannot be undone.`}
                    confirmLabel="Delete Plan"
                    triggerAriaLabel={`Delete ${plan.name}`}
                    triggerClassName="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition hover:bg-red-50 hover:border-red-300 active:scale-[0.95] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                    trigger={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    onConfirm={() => handleDelete(plan.slug)}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
