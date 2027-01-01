'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileEdit,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import ConfirmAlertDialog from './ConfirmAlertDialog';
import { useToast } from './Toaster';
import type { ManagedDestination } from '@/lib/content-store';
import { draftKeyTrip, hasDraft } from '@/lib/admin-drafts';

interface Props {
  initialPlans: ManagedDestination[];
}

export default function AdminTripsList({ initialPlans }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [plans, setPlans] = useState<ManagedDestination[]>(initialPlans);
  const [draftSlugs, setDraftSlugs] = useState<Set<string>>(new Set());
  const [hasNewDraft, setHasNewDraft] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const next = new Set<string>();
    for (const p of plans) {
      if (hasDraft(draftKeyTrip(p.slug))) next.add(p.slug);
    }
    setDraftSlugs(next);
    setHasNewDraft(hasDraft(draftKeyTrip('new')));
  }, [plans]);

  const handleDelete = async (slug: string, name: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/destinations/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        const msg = data.error ?? 'Failed to delete trip plan.';
        setError(msg);
        toast?.error(msg);
        return;
      }
      setPlans((prev) => prev.filter((p) => p.slug !== slug));
      setNotice(`Deleted "${name}".`);
      toast?.success(`Deleted "${name}".`);
      router.refresh();
    } catch {
      const msg = 'Network error deleting trip plan.';
      setError(msg);
      toast?.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
            Trip Plans &amp; Prices
          </h2>
          <p className="text-sm text-ink-muted">
            Tap Edit on any trip to open its full dedicated editor page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {hasNewDraft && (
            <Link
              href="/admin/trips/new"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 transition active:scale-[0.97]"
            >
              <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
              Resume New Trip Draft
            </Link>
          )}
          <Link href="/admin/trips/new" className="btn-primary w-fit active:scale-[0.97]">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Trip Plan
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

      {plans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-teal-950/20 bg-white p-12 text-center space-y-3">
          <p className="font-editorial text-2xl text-teal-950">No trip plans yet</p>
          <p className="text-sm text-ink-muted">Create your first holiday package to show it on the website.</p>
          <Link href="/admin/trips/new" className="btn-primary inline-flex">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Trip Plan
          </Link>
        </div>
      ) : (
        <div className="crossfade-in grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => {
            const hasSavedDraft = draftSlugs.has(plan.slug);
            return (
              <article
                key={plan.slug}
                className="group overflow-hidden rounded-3xl border border-teal-950/10 bg-white shadow-card flex flex-col transition hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <Link
                  href={`/admin/trips/${encodeURIComponent(plan.slug)}`}
                  className="relative aspect-[16/10] bg-teal-950/10 overflow-hidden block"
                >
                  <img
                    src={plan.image}
                    alt={plan.imageAlt || plan.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-900 shadow-xs">
                      {plan.category === 'domestic' ? 'India' : plan.country}
                    </span>
                    {hasSavedDraft && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-950 shadow-xs">
                        <FileEdit className="h-3 w-3" aria-hidden="true" />
                        Draft
                      </span>
                    )}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-editorial text-2xl font-medium text-teal-950 leading-tight">
                        {plan.name}
                      </h3>
                      <a
                        href={`/destinations/${encodeURIComponent(plan.slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="View live trip page"
                        aria-label={`Open live ${plan.name} page`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-canvas-soft hover:text-teal-700 transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="text-xs font-semibold text-teal-700">
                      {plan.duration} • {plan.itinerary.length} days
                    </p>
                    <p className="font-display text-lg font-bold text-amber-700">{plan.priceFrom}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-teal-950/8">
                    <Link
                      href={`/admin/trips/${encodeURIComponent(plan.slug)}`}
                      className="btn-outline-dark flex-1 !min-h-[38px] !px-3 !py-1.5 !text-xs active:scale-[0.97]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit Trip
                    </Link>
                    <ConfirmAlertDialog
                      title={`Delete "${plan.name}"?`}
                      description={`This permanently removes the ${plan.name} trip plan (${plan.duration}) from the website and database. This action cannot be undone.`}
                      confirmLabel="Delete Plan"
                      triggerAriaLabel={`Delete ${plan.name}`}
                      triggerClassName="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition hover:bg-red-50 hover:border-red-300 active:scale-[0.95] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                      trigger={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onConfirm={() => handleDelete(plan.slug, plan.name)}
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
