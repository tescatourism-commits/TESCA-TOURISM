'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Mail,
  MessageSquareText,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import AnimatedDropdown from './AnimatedDropdown';
import ConfirmAlertDialog from './ConfirmAlertDialog';
import LeadDetailsModal, { getDestinationFlag } from './LeadDetailsModal';
import ReasonPromptDialog from './ReasonPromptDialog';
import { AdminLeadsSkeleton } from './Skeleton';
import WhatsAppTemplateMenu from './WhatsAppTemplateMenu';
import type { InquiryRecord } from '@/lib/inquiries-store';
import { INQUIRY_STATUSES, type InquiryStatusValue } from '@/lib/validation';

const STATUS_BADGES: Record<InquiryStatusValue, string> = {
  new: 'bg-amber-50 text-amber-800 border-amber-300',
  contacted: 'bg-sky-50 text-sky-800 border-sky-300',
  quoted: 'bg-indigo-50 text-indigo-800 border-indigo-300',
  booked: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  archived: 'bg-slate-100 text-slate-600 border-slate-300',
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

function getTodayIso(): string {
  return new Date().toISOString().split('T')[0];
}

interface Props {
  onUnauthorized: () => void;
  onNewCountChange?: (count: number) => void;
}

export default function AdminLeadsPanel({ onUnauthorized, onNewCountChange }: Props) {
  const [items, setItems] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatusValue>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [detailLeadId, setDetailLeadId] = useState<string | null>(null);
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);

  const [reasonPrompt, setReasonPrompt] = useState<{
    id: string;
    name: string;
    status: 'booked' | 'archived';
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const [sliderPct, setSliderPct] = useState(0);
  const [hasTableOverflow, setHasTableOverflow] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchQuery(searchInput.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadInquiries = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setFetchError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (searchQuery) params.set('q', searchQuery);

      const res = await fetch(`/api/admin/inquiries?${params.toString()}`, {
        signal: controller.signal,
        cache: 'no-store',
      });

      if (res.status === 401) {
        onUnauthorized();
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        items?: InquiryRecord[];
        error?: string;
      };

      if (!res.ok) {
        setFetchError(data.error ?? 'Failed to load leads.');
        return;
      }

      const loaded = data.items ?? [];
      setItems(loaded);
      setSelectedIds((prev) => {
        const valid = new Set(loaded.map((l) => l.id));
        const next = new Set<string>();
        prev.forEach((id) => {
          if (valid.has(id)) next.add(id);
        });
        return next;
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setFetchError('Network error while loading leads.');
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery, onUnauthorized]);

  useEffect(() => {
    loadInquiries();
    return () => abortRef.current?.abort();
  }, [loadInquiries]);

  // Measure horizontal overflow for table scroll slider
  useEffect(() => {
    const el = tableRef.current;
    if (!el) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      setHasTableOverflow(max > 8);
      if (max > 0) setSliderPct(Math.round((el.scrollLeft / max) * 100));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [items.length]);

  const handleSliderChange = (pct: number) => {
    const el = tableRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollLeft = (pct / 100) * Math.max(0, max);
    setSliderPct(pct);
  };

  const scrollTableBy = (delta: number) => {
    tableRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const s of INQUIRY_STATUSES) map[s] = 0;
    for (const item of items) {
      map[item.status] = (map[item.status] ?? 0) + 1;
    }
    return map;
  }, [items]);

  useEffect(() => {
    if (statusFilter === 'all' && !searchQuery) {
      onNewCountChange?.(counts.new ?? 0);
    }
  }, [counts.new, statusFilter, searchQuery, onNewCountChange]);

  const patchInquiry = useCallback(
    async (
      id: string,
      payload: Record<string, unknown>,
      successMsg: string
    ): Promise<boolean> => {
      setSavingId(id);
      setFetchError(null);
      try {
        const res = await fetch(`/api/admin/inquiries/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.status === 401) {
          onUnauthorized();
          return false;
        }
        const data = (await res.json().catch(() => ({}))) as {
          item?: InquiryRecord;
          error?: string;
        };
        if (!res.ok || !data.item) {
          setFetchError(data.error ?? 'Failed to update lead.');
          return false;
        }
        setItems((prev) => prev.map((it) => (it.id === id ? data.item! : it)));
        showToast(successMsg);
        return true;
      } catch {
        setFetchError('Network error saving update.');
        return false;
      } finally {
        setSavingId(null);
      }
    },
    [onUnauthorized, showToast]
  );

  const deleteSingle = async (id: string) => {
    setSavingId(id);
    setFetchError(null);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFetchError(data.error ?? 'Failed to delete lead.');
        return;
      }
      setItems((prev) => prev.filter((it) => it.id !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      if (detailLeadId === id) setDetailLeadId(null);
      showToast('Lead deleted.');
    } catch {
      setFetchError('Network error deleting lead.');
    } finally {
      setSavingId(null);
    }
  };

  const deleteSelected = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setFetchError(null);
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        deletedCount?: number;
        error?: string;
      };
      if (!res.ok) {
        setFetchError(data.error ?? 'Failed to delete selected leads.');
        return;
      }
      const idSet = new Set(ids);
      setItems((prev) => prev.filter((it) => !idSet.has(it.id)));
      setSelectedIds(new Set());
      if (detailLeadId && idSet.has(detailLeadId)) setDetailLeadId(null);
      showToast(`${data.deletedCount ?? ids.length} lead(s) deleted.`);
    } catch {
      setFetchError('Network error deleting selected leads.');
    }
  };

  const handleStatusChange = (lead: InquiryRecord, nextStatus: InquiryStatusValue) => {
    if (nextStatus === lead.status) return;
    if (nextStatus === 'booked' || nextStatus === 'archived') {
      setReasonPrompt({ id: lead.id, name: lead.fullName, status: nextStatus });
      return;
    }
    patchInquiry(lead.id, { status: nextStatus }, `Status updated to ${nextStatus}.`);
  };

  const allSelected = items.length > 0 && selectedIds.size === items.length;
  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(items.map((l) => l.id)));
  };
  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyPhone = useCallback(
    async (id: string, phone: string) => {
      try {
        await navigator.clipboard.writeText(`+91 ${phone}`);
        setCopiedPhoneId(id);
        showToast(`Copied +91 ${phone}`);
        window.setTimeout(() => {
          setCopiedPhoneId((curr) => (curr === id ? null : curr));
        }, 1600);
      } catch {
        showToast('Could not copy phone number.');
      }
    },
    [showToast]
  );

  const detailLead = items.find((l) => l.id === detailLeadId) ?? null;
  const todayIso = getTodayIso();

  return (
    <div className="space-y-6">
      {/* Header + Top Scroll Slider + Bulk Delete */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
            Customer Leads
          </h2>
          <p className="text-sm text-ink-muted">
            Track inquiries, log follow-up calls, send WhatsApp templates, and manage statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasTableOverflow && (
            <div className="hidden lg:flex items-center gap-2 rounded-full border border-teal-950/10 bg-white px-3 py-1.5 shadow-xs text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                Scroll
              </span>
              <button
                type="button"
                aria-label="Scroll table left"
                onClick={() => scrollTableBy(-260)}
                className="rounded-full p-1 hover:bg-canvas-soft text-teal-950 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPct}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                aria-label="Scroll leads table horizontally"
                className="w-28 h-1.5 rounded-lg accent-teal-600 cursor-pointer"
              />
              <button
                type="button"
                aria-label="Scroll table right"
                onClick={() => scrollTableBy(260)}
                className="rounded-full p-1 hover:bg-canvas-soft text-teal-950 cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {items.length > 0 && (
            <ConfirmAlertDialog
              title={`Delete ${selectedIds.size} selected lead${selectedIds.size === 1 ? '' : 's'}?`}
              description="These lead records and their call history notes will be permanently removed. This action cannot be undone."
              confirmLabel="Delete Selected"
              triggerDisabled={selectedIds.size === 0}
              triggerClassName="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-700 transition hover:bg-red-100 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              trigger={
                <>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {selectedIds.size > 0
                    ? `Delete Selected (${selectedIds.size})`
                    : 'Delete Selected'}
                </>
              }
              onConfirm={deleteSelected}
            />
          )}

          <button
            type="button"
            onClick={loadInquiries}
            className="btn-outline-dark !min-h-[42px] !px-4 !py-2 !text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {(['all', 'new', 'contacted', 'quoted', 'booked'] as const).map((key) => (
          <div
            key={key}
            className="rounded-2xl border border-teal-950/10 bg-white p-4 sm:p-5 shadow-card space-y-1"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
              {key === 'all' ? 'Showing' : key}
            </p>
            <p className="font-editorial text-3xl font-medium text-teal-950">
              {counts[key] ?? 0}
            </p>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['all', ...INQUIRY_STATUSES] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={active}
                className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                  active
                    ? 'bg-teal-950 text-white'
                    : 'border border-teal-950/15 bg-white text-ink-soft hover:border-teal-600'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <label className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, phone, route..."
            className="min-h-[44px] w-full rounded-full border border-teal-950/15 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
          />
        </label>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[110] inline-flex items-center gap-2 rounded-full bg-teal-950 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          {toast}
        </div>
      )}

      {fetchError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-800"
        >
          {fetchError}
        </div>
      )}

      {/* Body */}
      {loading && items.length === 0 ? (
        <AdminLeadsSkeleton rows={5} />
      ) : items.length === 0 ? (
        <div className="crossfade-in rounded-3xl border border-dashed border-teal-950/20 bg-white p-12 text-center space-y-2">
          <p className="font-editorial text-2xl text-teal-950">No leads found</p>
          <p className="text-sm text-ink-muted">
            New trip inquiries from the website will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="crossfade-in">
          {/* Desktop Table View */}
          <div className="hidden lg:block relative rounded-3xl border border-teal-950/10 bg-white shadow-card overflow-hidden">
            <div
              ref={tableRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                const max = el.scrollWidth - el.clientWidth;
                if (max > 0) setSliderPct(Math.round((el.scrollLeft / max) * 100));
              }}
              className="overflow-x-auto w-full scroll-smooth"
            >
              <table className="w-full min-w-[1040px] text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-950/10 bg-canvas-soft text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-4 w-[48px] text-center">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all leads"
                        className="h-4 w-4 rounded border-teal-950/25 accent-teal-600 cursor-pointer"
                      />
                    </th>
                    <th className="px-4 py-4 w-[155px]">Submitted</th>
                    <th className="px-4 py-4 w-[200px]">Trip / Destination</th>
                    <th className="px-4 py-4 w-[195px]">Traveler</th>
                    <th className="px-4 py-4 w-[240px]">Contact</th>
                    <th className="px-4 py-4 w-[160px]">Status</th>
                    <th className="px-5 py-4 text-right w-[180px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-950/8">
                  {items.map((item) => {
                    const checked = selectedIds.has(item.id);
                    const isSaving = savingId === item.id;
                    const noteCount = item.followupHistory?.length ?? 0;
                    const isOverdue = Boolean(
                      item.nextFollowupDate && item.nextFollowupDate <= todayIso && item.status !== 'booked' && item.status !== 'archived'
                    );

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          checked ? 'bg-teal-50/50' : 'hover:bg-canvas/70'
                        }`}
                      >
                        <td className="px-5 py-4 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOne(item.id)}
                            aria-label={`Select ${item.fullName}`}
                            className="h-4 w-4 rounded border-teal-950/25 accent-teal-600 cursor-pointer"
                          />
                        </td>

                        <td className="px-4 py-4 text-ink-soft whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
                            {formatDate(item.createdAt)}
                          </span>
                        </td>

                        <td className="px-4 py-4 space-y-1.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-900 border border-teal-600/15">
                            <span>{getDestinationFlag(item.destination)}</span>
                            <span>{item.destination}</span>
                          </span>
                          <div className="flex flex-wrap gap-1.5 text-[11px] text-ink-muted">
                            <span className="font-medium text-ink-soft">{item.travelType}</span>
                            <span>• {item.travelMonth}</span>
                          </div>
                          <p className="text-[11px] font-semibold text-amber-800">
                            {item.budget} • {item.travelers}
                          </p>
                        </td>

                        <td className="px-4 py-4 space-y-1.5">
                          <p className="font-display text-sm font-bold text-teal-950">
                            {item.fullName}
                          </p>
                          {(noteCount > 0 || item.nextFollowupDate) && (
                            <div className="flex flex-wrap gap-1.5">
                              {noteCount > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-800 border border-violet-200">
                                  <MessageSquareText className="h-3 w-3" aria-hidden="true" />
                                  {noteCount} {noteCount === 1 ? 'Note' : 'Notes'}
                                </span>
                              )}
                              {item.nextFollowupDate && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                                    isOverdue
                                      ? 'bg-red-50 text-red-700 border-red-200'
                                      : 'bg-amber-50 text-amber-800 border-amber-200'
                                  }`}
                                >
                                  <Clock className="h-3 w-3" aria-hidden="true" />
                                  Next: {item.nextFollowupDate}
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-4 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`tel:+91${item.phone}`}
                              className="inline-flex items-center gap-1 font-mono text-xs font-bold text-teal-950 hover:text-teal-700"
                            >
                              <Phone className="h-3 w-3 text-teal-600 shrink-0" aria-hidden="true" />
                              +91 {item.phone}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyPhone(item.id, item.phone)}
                              aria-label={`Copy phone number for ${item.fullName}`}
                              title="Copy phone number"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-teal-950/10 bg-canvas text-ink-muted transition hover:border-teal-600 hover:text-teal-700 active:scale-90 cursor-pointer"
                            >
                              {copiedPhoneId === item.id ? (
                                <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                              ) : (
                                <Copy className="h-3 w-3" aria-hidden="true" />
                              )}
                            </button>
                            <WhatsAppTemplateMenu
                              name={item.fullName}
                              phone={item.phone}
                              destination={item.destination}
                              travelMonth={item.travelMonth}
                            />
                          </div>
                          {item.email && (
                            <a
                              href={`mailto:${item.email}`}
                              className="flex items-center gap-1 text-[11px] text-ink-muted hover:text-teal-700 truncate max-w-[220px]"
                            >
                              <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">{item.email}</span>
                            </a>
                          )}
                        </td>

                        <td className="px-4 py-4 space-y-1">
                          <AnimatedDropdown
                            variant="compact"
                            align="start"
                            ariaLabel={`Status for ${item.fullName}`}
                            value={item.status}
                            disabled={isSaving}
                            onValueChange={(val) =>
                              handleStatusChange(item, val as InquiryStatusValue)
                            }
                            options={INQUIRY_STATUSES.map((s) => ({ value: s, label: s }))}
                          />
                          {item.completionReason && (
                            <p
                              title={item.completionReason}
                              className="max-w-[150px] truncate text-[10px] italic text-ink-muted"
                            >
                              “{item.completionReason}”
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailLeadId(item.id)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-teal-950/15 bg-white px-3.5 py-1.5 text-xs font-bold text-teal-950 transition hover:border-teal-600 hover:bg-teal-50/50 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                              View Details
                            </button>
                            <ConfirmAlertDialog
                              title={`Delete lead for ${item.fullName}?`}
                              description={`This will permanently remove the ${item.destination} inquiry (+91 ${item.phone}) and its call notes. This action cannot be undone.`}
                              confirmLabel="Delete Lead"
                              triggerDisabled={isSaving}
                              triggerAriaLabel={`Delete lead for ${item.fullName}`}
                              triggerClassName="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition hover:bg-red-50 hover:border-red-300 cursor-pointer disabled:opacity-50"
                              trigger={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                              onConfirm={() => deleteSingle(item.id)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {hasTableOverflow && (
              <div className="sticky bottom-3 flex justify-end px-4 pb-3 pointer-events-none">
                <div className="pointer-events-auto flex items-center gap-2.5 rounded-full glass-panel px-4 py-2 text-xs shadow-lg">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800">
                    Scroll
                  </span>
                  <button
                    type="button"
                    aria-label="Scroll table left"
                    onClick={() => scrollTableBy(-260)}
                    className="rounded-full p-1 hover:bg-white cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sliderPct}
                    onChange={(e) => handleSliderChange(Number(e.target.value))}
                    aria-label="Scroll table horizontally"
                    className="w-36 h-1.5 accent-teal-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    aria-label="Scroll table right"
                    onClick={() => scrollTableBy(260)}
                    className="rounded-full p-1 hover:bg-white cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Card View */}
          <div className="space-y-4 lg:hidden">
            <label className="inline-flex items-center gap-2 rounded-full border border-teal-950/10 bg-white px-4 py-2 text-xs font-bold text-teal-950 shadow-xs">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="h-4 w-4 accent-teal-600"
              />
              Select all ({items.length})
            </label>

            {items.map((item) => {
              const checked = selectedIds.has(item.id);
              const isSaving = savingId === item.id;
              const noteCount = item.followupHistory?.length ?? 0;
              const isOverdue = Boolean(
                item.nextFollowupDate && item.nextFollowupDate <= todayIso && item.status !== 'booked' && item.status !== 'archived'
              );

              return (
                <article
                  key={item.id}
                  className={`rounded-3xl border bg-white p-5 shadow-card space-y-4 ${
                    checked ? 'border-teal-600 bg-teal-50/20' : 'border-teal-950/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOne(item.id)}
                        aria-label={`Select ${item.fullName}`}
                        className="mt-1 h-4 w-4 shrink-0 accent-teal-600"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-teal-950">
                            {item.fullName}
                          </h3>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_BADGES[item.status]}`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-teal-700">
                          {getDestinationFlag(item.destination)} {item.destination} • {item.travelType}
                        </p>
                        <p className="text-xs text-ink-soft">
                          {item.travelMonth} • {item.travelers} • <strong>{item.budget}</strong>
                        </p>
                        <p className="text-[11px] text-ink-muted">{formatDate(item.createdAt)}</p>
                      </div>
                    </div>
                  </div>

                  {(noteCount > 0 || item.nextFollowupDate || item.completionReason) && (
                    <div className="flex flex-wrap gap-1.5">
                      {noteCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-800 border border-violet-200">
                          <MessageSquareText className="h-3 w-3" aria-hidden="true" />
                          {noteCount} {noteCount === 1 ? 'Note' : 'Notes'}
                        </span>
                      )}
                      {item.nextFollowupDate && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                            isOverdue
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          Next: {item.nextFollowupDate}
                        </span>
                      )}
                      {item.completionReason && (
                        <p className="w-full text-xs italic text-ink-muted">
                          “{item.completionReason}”
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-teal-950/8">
                    <a
                      href={`tel:+91${item.phone}`}
                      className="btn-outline-dark !min-h-[38px] !px-3 !py-1.5 !text-xs font-mono"
                    >
                      <Phone className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                      {item.phone}
                    </a>
                    <WhatsAppTemplateMenu
                      name={item.fullName}
                      phone={item.phone}
                      destination={item.destination}
                      travelMonth={item.travelMonth}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <AnimatedDropdown
                      variant="compact"
                      align="start"
                      ariaLabel={`Status for ${item.fullName}`}
                      value={item.status}
                      disabled={isSaving}
                      onValueChange={(val) =>
                        handleStatusChange(item, val as InquiryStatusValue)
                      }
                      options={INQUIRY_STATUSES.map((s) => ({ value: s, label: s }))}
                    />
                    <button
                      type="button"
                      onClick={() => setDetailLeadId(item.id)}
                      className="btn-outline-dark flex-1 !min-h-[42px] !px-3.5 !py-2 !text-xs"
                    >
                      <Eye className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                      View Details
                    </button>
                    <ConfirmAlertDialog
                      title={`Delete lead for ${item.fullName}?`}
                      description={`This will permanently remove the ${item.destination} inquiry (+91 ${item.phone}) and its call notes.`}
                      confirmLabel="Delete Lead"
                      triggerDisabled={isSaving}
                      triggerAriaLabel={`Delete lead for ${item.fullName}`}
                      triggerClassName="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-red-200 bg-white text-red-600 cursor-pointer"
                      trigger={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                      onConfirm={() => deleteSingle(item.id)}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Lead Details + Follow-Up Call Timeline Modal */}
      <LeadDetailsModal
        lead={detailLead}
        onClose={() => setDetailLeadId(null)}
        onPatch={patchInquiry}
      />

      {/* Booking / Archive Reason Prompt Modal (replaces native browser prompt()) */}
      <ReasonPromptDialog
        open={Boolean(reasonPrompt)}
        onOpenChange={(next) => {
          if (!next) setReasonPrompt(null);
        }}
        title={
          reasonPrompt?.status === 'booked'
            ? `Mark ${reasonPrompt.name} as Booked`
            : `Archive ${reasonPrompt?.name ?? 'lead'}`
        }
        description={
          reasonPrompt?.status === 'booked'
            ? 'Add a quick booking note (package finalized, dates, or advance received).'
            : 'Add a short reason for archiving this lead (e.g. postponed, budget mismatch, unreachable).'
        }
        placeholder={
          reasonPrompt?.status === 'booked'
            ? 'e.g. Confirmed 6N/7D Shimla-Manali for 2 adults, advance received'
            : 'e.g. Client postponed trip to next winter'
        }
        confirmLabel={
          reasonPrompt?.status === 'booked' ? 'Save & Mark Booked' : 'Save & Archive'
        }
        onSubmit={async (reason) => {
          if (!reasonPrompt) return;
          await patchInquiry(
            reasonPrompt.id,
            { status: reasonPrompt.status, completionReason: reason },
            reasonPrompt.status === 'booked' ? 'Lead marked as booked!' : 'Lead archived.'
          );
        }}
      />
    </div>
  );
}
