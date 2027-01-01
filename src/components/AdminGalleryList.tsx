'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  FileEdit,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import ConfirmAlertDialog from './ConfirmAlertDialog';
import { useToast } from './Toaster';
import type { GalleryImageRecord } from '@/lib/content-store';
import { draftKeyGallery, hasDraft } from '@/lib/admin-drafts';

interface Props {
  initialImages: GalleryImageRecord[];
}

export default function AdminGalleryList({ initialImages }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [images, setImages] = useState<GalleryImageRecord[]>(initialImages);
  const [draftIds, setDraftIds] = useState<Set<string>>(new Set());
  const [hasNewDraft, setHasNewDraft] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const next = new Set<string>();
    for (const img of images) {
      if (hasDraft(draftKeyGallery(img.id))) next.add(img.id);
    }
    setDraftIds(next);
    setHasNewDraft(hasDraft(draftKeyGallery('new')));
  }, [images]);

  const handleDelete = async (id: string, title: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError('Failed to remove photo.');
        toast?.error('Failed to remove photo.');
        return;
      }
      setImages((prev) => prev.filter((g) => g.id !== id));
      setNotice(`Removed "${title}" from gallery.`);
      toast?.success(`Removed "${title}" from gallery.`);
      router.refresh();
    } catch {
      setError('Network error removing photo.');
      toast?.error('Network error removing photo.');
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
            Click Edit on any photo or Add Photo to open the dedicated upload page with live preview.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {hasNewDraft && (
            <Link
              href="/admin/gallery/new"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 transition active:scale-[0.97]"
            >
              <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
              Resume Draft
            </Link>
          )}
          <Link href="/admin/gallery/new" className="btn-primary w-fit active:scale-[0.97]">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Photo
          </Link>
        </div>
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

      {images.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-teal-950/20 bg-white p-12 text-center space-y-3">
          <p className="font-editorial text-2xl text-teal-950">No photos yet</p>
          <p className="text-sm text-ink-muted">Click “Add Photo” above to upload your first image.</p>
          <Link href="/admin/gallery/new" className="btn-primary inline-flex">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Photo
          </Link>
        </div>
      ) : (
        <div className="crossfade-in grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {images.map((item) => {
            const hasSavedDraft = draftIds.has(item.id);
            return (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-teal-950/10 bg-white shadow-card flex flex-col transition hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <Link
                  href={`/admin/gallery/${encodeURIComponent(item.id)}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-teal-950/10 block"
                >
                  <img
                    src={item.img}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {hasSavedDraft && (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-950 shadow-xs">
                      <FileEdit className="h-3 w-3" aria-hidden="true" />
                      Draft
                    </span>
                  )}
                </Link>
                <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                  <div className="space-y-0.5">
                    <h3 className="font-display text-sm font-bold text-teal-950 leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-ink-muted truncate">{item.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-teal-950/8">
                    <Link
                      href={`/admin/gallery/${encodeURIComponent(item.id)}`}
                      className="btn-outline-dark flex-1 !min-h-[38px] !px-3 !py-1.5 !text-xs active:scale-[0.97]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                    <ConfirmAlertDialog
                      title={`Delete "${item.title}"?`}
                      description="This photo will be removed from the gallery page and database. This action cannot be undone."
                      confirmLabel="Delete Photo"
                      triggerAriaLabel={`Delete ${item.title}`}
                      triggerClassName="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition hover:bg-red-50 hover:border-red-300 active:scale-[0.95] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                      trigger={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onConfirm={() => handleDelete(item.id, item.title)}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
