'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import type { GalleryImageRecord } from '@/lib/content-store';
import { galleryImageCreateSchema } from '@/lib/validation';

const INPUT_CLASS =
  'min-h-[44px] w-full rounded-xl border border-teal-950/15 bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted/65 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15';

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-red-600">{message}</p>;
}

export default function AdminGalleryPanel() {
  const [images, setImages] = useState<GalleryImageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState({
    img: '',
    title: '',
    description: '',
    url: '/destinations',
    width: 800,
    height: 600,
    sortOrder: 0,
  });

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/gallery', { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as {
        items?: GalleryImageRecord[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Failed to load gallery.');
        return;
      }
      setImages(data.items ?? []);
    } catch {
      setError('Network error loading gallery.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const clearError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const openNew = () => {
    setError(null);
    setNotice(null);
    setFieldErrors({});
    setEditingId('new');
    setDraft({
      img: '',
      title: '',
      description: '',
      url: '/destinations',
      width: 800,
      height: 600,
      sortOrder: images.length + 1,
    });
  };

  const openEdit = (item: GalleryImageRecord) => {
    setError(null);
    setNotice(null);
    setFieldErrors({});
    setEditingId(item.id);
    setDraft({
      img: item.img,
      title: item.title,
      description: item.description,
      url: item.url,
      width: item.width,
      height: item.height,
      sortOrder: item.sortOrder,
    });
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? 'Upload failed.');
        return;
      }
      setDraft((prev) => ({ ...prev, img: data.url! }));
      clearError('img');
      setNotice('Photo uploaded — fill the details below and click Save.');
    } catch {
      setError('Network error uploading photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setError(null);
    setNotice(null);

    const parsed = galleryImageCreateSchema.safeParse({
      ...draft,
      url: draft.url.trim() || '/destinations',
      width: Number(draft.width),
      height: Number(draft.height),
      sortOrder: Number(draft.sortOrder),
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'img');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setError('Please fix the highlighted fields before saving.');
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const isNew = editingId === 'new';
      const res = await fetch(
        isNew ? '/api/admin/gallery' : `/api/admin/gallery/${editingId}`,
        {
          method: isNew ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsed.data),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        issues?: { path: (string | number)[]; message: string }[];
      };
      if (!res.ok) {
        if (data.issues?.length) {
          const serverFields: Record<string, string> = {};
          for (const iss of data.issues) {
            const k = String(iss.path[0] ?? 'img');
            if (!serverFields[k]) serverFields[k] = iss.message;
          }
          setFieldErrors(serverFields);
        }
        setError(data.error ?? 'Failed to save photo.');
        return;
      }
      setEditingId(null);
      setNotice(isNew ? 'Photo added to gallery.' : 'Photo updated.');
      await loadGallery();
    } catch {
      setError('Network error saving photo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError('Failed to remove photo.');
        return;
      }
      setConfirmDeleteId(null);
      setNotice('Photo removed from gallery.');
      await loadGallery();
    } catch {
      setError('Network error removing photo.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
            Gallery Photos
          </h2>
          <p className="text-sm text-ink-muted">
            Upload new travel photos or edit titles, places, and linked trip pages shown on /gallery.
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary w-fit">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Photo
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

      {editingId && (
        <form
          onSubmit={handleSave}
          noValidate
          className="rounded-3xl border border-teal-950/15 bg-white p-5 sm:p-8 shadow-xl space-y-5"
        >
          <div className="flex items-center justify-between border-b border-teal-950/10 pb-3">
            <h3 className="font-editorial text-2xl text-teal-950">
              {editingId === 'new' ? 'Add Gallery Photo' : 'Edit Gallery Photo'}
            </h3>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              aria-label="Close photo editor"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-teal-950/15 hover:bg-canvas cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-2xl border border-teal-950/8 bg-canvas p-5 grid grid-cols-1 gap-5 sm:grid-cols-12 items-start">
            <div className="sm:col-span-4">
              {draft.img ? (
                <img
                  src={draft.img}
                  alt={draft.title || 'Preview'}
                  className="aspect-[4/3] w-full rounded-2xl object-cover bg-teal-950/10"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-dashed border-teal-950/20 bg-white text-xs text-ink-muted">
                  Photo preview
                </div>
              )}
            </div>

            <div className="sm:col-span-8 space-y-4">
              <label className="btn-outline-dark !min-h-[40px] !px-4 !py-2 !text-xs cursor-pointer w-fit">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {uploading ? 'Uploading...' : 'Upload Image File (PNG / JPG / WebP, max 5 MB)'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f);
                  }}
                />
              </label>

              <div>
                <label htmlFor="gal-img" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Image Path or URL *
                </label>
                <input
                  id="gal-img"
                  type="text"
                  value={draft.img}
                  onChange={(e) => {
                    setDraft((p) => ({ ...p, img: e.target.value }));
                    clearError('img');
                  }}
                  placeholder="/images/goa.jpg or https://..."
                  className={`${INPUT_CLASS} font-mono text-xs`}
                />
                <FieldError message={fieldErrors.img} />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gal-title" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Photo Title *
                  </label>
                  <input
                    id="gal-title"
                    type="text"
                    value={draft.title}
                    onChange={(e) => {
                      setDraft((p) => ({ ...p, title: e.target.value }));
                      clearError('title');
                    }}
                    placeholder="e.g. Goa Sunset Beach"
                    className={INPUT_CLASS}
                  />
                  <FieldError message={fieldErrors.title} />
                </div>

                <div>
                  <label htmlFor="gal-desc" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Place / Subtitle *
                  </label>
                  <input
                    id="gal-desc"
                    type="text"
                    value={draft.description}
                    onChange={(e) => {
                      setDraft((p) => ({ ...p, description: e.target.value }));
                      clearError('description');
                    }}
                    placeholder="e.g. North Goa, India"
                    className={INPUT_CLASS}
                  />
                  <FieldError message={fieldErrors.description} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gal-url" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Link to Trip Page <span className="font-normal normal-case text-ink-muted">(auto if empty)</span>
                  </label>
                  <input
                    id="gal-url"
                    type="text"
                    value={draft.url}
                    onChange={(e) => {
                      setDraft((p) => ({ ...p, url: e.target.value }));
                      clearError('url');
                    }}
                    placeholder="/destinations/shimla-manali"
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />
                  <FieldError message={fieldErrors.url} />
                </div>
                <div>
                  <label htmlFor="gal-order" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Display Order
                  </label>
                  <input
                    id="gal-order"
                    type="number"
                    min={0}
                    max={9999}
                    value={draft.sortOrder}
                    onChange={(e) => {
                      setDraft((p) => ({ ...p, sortOrder: Number(e.target.value) }));
                      clearError('sortOrder');
                    }}
                    placeholder="1"
                    className={INPUT_CLASS}
                  />
                  <FieldError message={fieldErrors.sortOrder} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gal-width" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Width (px)
                  </label>
                  <input
                    id="gal-width"
                    type="number"
                    min={100}
                    max={6000}
                    value={draft.width}
                    onChange={(e) => {
                      setDraft((p) => ({ ...p, width: Number(e.target.value) }));
                      clearError('width');
                    }}
                    placeholder="800"
                    className={INPUT_CLASS}
                  />
                  <FieldError message={fieldErrors.width} />
                </div>
                <div>
                  <label htmlFor="gal-height" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Height (px)
                  </label>
                  <input
                    id="gal-height"
                    type="number"
                    min={100}
                    max={6000}
                    value={draft.height}
                    onChange={(e) => {
                      setDraft((p) => ({ ...p, height: Number(e.target.value) }));
                      clearError('height');
                    }}
                    placeholder="600"
                    className={INPUT_CLASS}
                  />
                  <FieldError message={fieldErrors.height} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditingId(null)} className="btn-outline-dark">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Photo'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-sm text-ink-muted shadow-card">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-teal-600" aria-hidden="true" />
          Loading gallery...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {images.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-teal-950/10 bg-white shadow-card flex flex-col"
            >
              <img
                src={item.img}
                alt={item.title}
                className="aspect-[4/3] w-full object-cover bg-teal-950/10"
              />
              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div>
                  <h3 className="font-display text-sm font-bold text-teal-950">{item.title}</h3>
                  <p className="text-xs text-ink-muted">{item.description}</p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-teal-950/8">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="btn-outline-dark flex-1 !min-h-[36px] !px-2.5 !py-1 !text-xs"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    Edit
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-full bg-red-600 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                    >
                      Sure?
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-full border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
