'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import ConfirmAlertDialog from './ConfirmAlertDialog';
import type { GalleryImageRecord } from '@/lib/content-store';
import { galleryImageCreateSchema } from '@/lib/validation';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

function clampDim(val: number, fallback: number): number {
  if (!Number.isFinite(val) || val <= 0) return fallback;
  return Math.max(100, Math.min(6000, Math.round(val)));
}

function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = {
        width: clampDim(img.naturalWidth, 800),
        height: clampDim(img.naturalHeight, 600),
      };
      URL.revokeObjectURL(objectUrl);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: 800, height: 600 });
    };
    img.src = objectUrl;
  });
}

export default function AdminGalleryPanel() {
  const [images, setImages] = useState<GalleryImageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ img?: string; title?: string }>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [img, setImg] = useState('');
  const [title, setTitle] = useState('');
  const [meta, setMeta] = useState({
    description: '',
    url: '/destinations',
    width: 800,
    height: 600,
    sortOrder: 0,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const openNew = () => {
    setError(null);
    setNotice(null);
    setFieldErrors({});
    setEditingId('new');
    setImg('');
    setTitle('');
    setMeta({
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
    setImg(item.img);
    setTitle(item.title);
    setMeta({
      description: item.description,
      url: item.url || '/destinations',
      width: item.width || 800,
      height: item.height || 600,
      sortOrder: item.sortOrder ?? 0,
    });
  };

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
    if (file.size === 0 || file.size > MAX_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        img: 'Photo must be smaller than 5 MB.',
      }));
      return;
    }

    setUploading(true);
    setFieldErrors((prev) => ({ ...prev, img: undefined }));
    try {
      const dimsPromise = readImageDimensions(file);
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? 'Upload failed. Please try again.');
        return;
      }
      const dims = await dimsPromise;
      setImg(data.url);
      setMeta((prev) => ({ ...prev, width: dims.width, height: dims.height }));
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
      setNotice('Photo uploaded! Enter a title and click Save.');
    } catch {
      setError('Network error uploading photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUpload(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setError(null);
    setNotice(null);

    const parsed = galleryImageCreateSchema.safeParse({
      img,
      title,
      description: meta.description,
      url: meta.url || '/destinations',
      width: meta.width,
      height: meta.height,
      sortOrder: meta.sortOrder,
    });

    if (!parsed.success) {
      const next: { img?: string; title?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'img' && !next.img) next.img = 'Please upload a photo first.';
        if (issue.path[0] === 'title' && !next.title) next.title = issue.message;
      }
      setFieldErrors(next);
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
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Failed to save photo.');
        return;
      }
      setEditingId(null);
      setNotice(isNew ? 'Photo added to gallery!' : 'Photo updated!');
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
            Just upload a photo and give it a name — we handle the rest automatically.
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
          className="rounded-3xl border border-teal-950/15 bg-white p-5 sm:p-8 shadow-xl space-y-6 max-w-2xl"
        >
          <div className="flex items-center justify-between border-b border-teal-950/10 pb-3">
            <h3 className="font-editorial text-2xl text-teal-950">
              {editingId === 'new' ? 'Upload a Photo' : 'Edit Photo'}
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

          {/* Step 1: Upload Photo */}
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
              onDrop={handleDrop}
              className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                dragActive
                  ? 'border-teal-600 bg-teal-50/70'
                  : fieldErrors.img
                  ? 'border-red-300 bg-red-50/40'
                  : 'border-teal-950/20 bg-canvas hover:border-teal-600/60 hover:bg-teal-50/30'
              } ${img ? 'p-2' : 'px-6 py-10 text-center'}`}
            >
              {img ? (
                <div className="relative w-full">
                  <img
                    src={img}
                    alt={title || 'Uploaded photo preview'}
                    className="aspect-[16/10] w-full rounded-xl object-cover bg-teal-950/10"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-bold text-teal-950 shadow-md backdrop-blur-md">
                    {uploading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        Change Photo
                      </>
                    )}
                  </span>
                </div>
              ) : uploading ? (
                <div className="space-y-2 py-4">
                  <Loader2 className="mx-auto h-7 w-7 animate-spin text-teal-600" aria-hidden="true" />
                  <p className="text-sm font-semibold text-teal-950">Uploading photo...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-600/15">
                    <ImagePlus className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-bold text-teal-950">
                    Click to upload a photo
                  </p>
                  <p className="text-xs text-ink-muted">
                    or drag and drop • PNG, JPG or WebP (max 5 MB)
                  </p>
                </div>
              )}
            </div>
            {fieldErrors.img && (
              <p className="text-xs font-medium text-red-600">{fieldErrors.img}</p>
            )}
          </div>

          {/* Step 2: Photo Title */}
          <div className="space-y-2">
            <label
              htmlFor="gal-title"
              className="block text-xs font-bold uppercase tracking-wider text-ink-soft"
            >
              2. Photo Title *
            </label>
            <input
              id="gal-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="e.g. Goa Sunset Beach"
              className="min-h-[48px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm sm:text-base text-ink placeholder:text-ink-muted/65 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15"
            />
            {fieldErrors.title && (
              <p className="text-xs font-medium text-red-600">{fieldErrors.title}</p>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-1">
            <button type="button" onClick={() => setEditingId(null)} className="btn-outline-dark">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="btn-primary disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                'Save Photo'
              )}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-sm text-ink-muted shadow-card">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-teal-600" aria-hidden="true" />
          Loading gallery...
        </div>
      ) : images.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-teal-950/20 bg-white p-12 text-center space-y-2">
          <p className="font-editorial text-2xl text-teal-950">No photos yet</p>
          <p className="text-sm text-ink-muted">Click “Add Photo” above to upload your first image.</p>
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
                <h3 className="font-display text-sm font-bold text-teal-950 leading-snug">
                  {item.title}
                </h3>
                <div className="flex items-center gap-2 pt-2 border-t border-teal-950/8">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="btn-outline-dark flex-1 !min-h-[38px] !px-3 !py-1.5 !text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <ConfirmAlertDialog
                    title={`Delete "${item.title}"?`}
                    description="This photo will be removed from the gallery page and database. This action cannot be undone."
                    confirmLabel="Delete Photo"
                    triggerAriaLabel={`Delete ${item.title}`}
                    triggerClassName="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition hover:bg-red-50 hover:border-red-300 active:scale-[0.95] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                    trigger={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    onConfirm={() => handleDelete(item.id)}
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
