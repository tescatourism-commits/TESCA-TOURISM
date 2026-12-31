'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Images,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  Map as MapIcon,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import AnimatedDropdown from './AnimatedDropdown';
import ConfirmAlertDialog from './ConfirmAlertDialog';
import AdminPlansPanel from './AdminPlansPanel';
import AdminGalleryPanel from './AdminGalleryPanel';
import type { InquiryRecord, StorageMode } from '@/lib/inquiries-store';
import { INQUIRY_STATUSES, type InquiryStatusValue } from '@/lib/validation';

interface Props {
  initialAuthenticated: boolean;
  authConfigured: boolean;
  storageMode: StorageMode;
  mailerConfigured: boolean;
}

type AdminTab = 'leads' | 'plans' | 'gallery';

const STATUS_BADGES: Record<InquiryStatusValue, string> = {
  new: 'bg-amber-100 text-amber-800 border-amber-300',
  contacted: 'bg-teal-50 text-teal-800 border-teal-200',
  quoted: 'bg-sky-50 text-sky-800 border-sky-200',
  booked: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  archived: 'bg-slate-100 text-slate-600 border-slate-200',
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminDashboard({
  initialAuthenticated,
  authConfigured,
  storageMode,
  mailerConfigured,
}: Props) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [activeTab, setActiveTab] = useState<AdminTab>('leads');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [items, setItems] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatusValue>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadInquiries = useCallback(async () => {
    if (!authenticated || activeTab !== 'leads') return;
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
        setAuthenticated(false);
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        items?: InquiryRecord[];
        error?: string;
      };

      if (!res.ok) {
        setFetchError(data.error ?? 'Failed to load inquiries.');
        return;
      }

      const loaded = data.items ?? [];
      setItems(loaded);
      setNoteDrafts((prev) => {
        const next = { ...prev };
        for (const item of loaded) {
          if (next[item.id] === undefined) {
            next[item.id] = item.adminNotes ?? '';
          }
        }
        return next;
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setFetchError('Network error loading inquiries.');
    } finally {
      setLoading(false);
    }
  }, [authenticated, activeTab, statusFilter, searchQuery]);

  useEffect(() => {
    loadInquiries();
    return () => abortRef.current?.abort();
  }, [loadInquiries]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error ?? 'Sign in failed.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setLoginError('Network error signing in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setItems([]);
  };

  const patchInquiry = async (
    id: string,
    payload: { status?: InquiryStatusValue; adminNotes?: string | null }
  ) => {
    setSavingId(id);
    setFetchError(null);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        item?: InquiryRecord;
        error?: string;
      };
      if (!res.ok || !data.item) {
        setFetchError(data.error ?? 'Failed to update inquiry.');
        return;
      }
      setItems((prev) => prev.map((it) => (it.id === id ? data.item! : it)));
      setNoteDrafts((prev) => ({ ...prev, [id]: data.item!.adminNotes ?? '' }));
      setSavedNoticeId(id);
      setTimeout(() => {
        setSavedNoticeId((cur) => (cur === id ? null : cur));
      }, 2000);
    } catch {
      setFetchError('Network error saving update.');
    } finally {
      setSavingId(null);
    }
  };

  const deleteInquiryById = async (id: string) => {
    setSavingId(id);
    setFetchError(null);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'DELETE',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFetchError(data.error ?? 'Failed to delete lead.');
        return;
      }
      setItems((prev) => prev.filter((it) => it.id !== id));
      setNoteDrafts((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } catch {
      setFetchError('Network error deleting lead.');
    } finally {
      setSavingId(null);
    }
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const s of INQUIRY_STATUSES) map[s] = 0;
    for (const item of items) {
      map[item.status] = (map[item.status] ?? 0) + 1;
    }
    return map;
  }, [items]);

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-sm items-center justify-center">
        <div className="w-full rounded-[2rem] border border-teal-950/10 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(4,32,34,0.16)] space-y-6">
          <div className="flex justify-center">
            <img
              src="/images/tesca-tourism-logo.png"
              alt="TESCA Tourism"
              width={200}
              height={78}
              className="h-12 w-auto object-contain"
            />
          </div>

          {!authConfigured && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Login not configured
              </p>
              <p>
                Set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code>, and <code>SESSION_SECRET</code>.
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="text-xs font-bold uppercase tracking-wider text-ink-soft"
              >
                Email ID
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-bold uppercase tracking-wider text-ink-soft"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
              />
            </div>

            {loginError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !email || !password}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Standalone Admin Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src="/images/tesca-tourism-logo.png"
            alt="TESCA Tourism"
            width={180}
            height={70}
            className="h-11 w-auto object-contain"
          />
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${
                storageMode === 'postgres'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              {storageMode === 'postgres'
                ? 'Neon Postgres'
                : storageMode === 'memory'
                ? 'Local Memory Store'
                : 'DB Unconfigured'}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${
                mailerConfigured
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {mailerConfigured ? 'Gmail SMTP Ready' : 'Gmail Unconfigured'}
            </span>
          </div>
        </div>

        <button type="button" onClick={handleLogout} className="btn-outline-dark !px-4 !py-2.5 w-fit">
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>

      {/* Separate Panels Switcher: Leads | Trip Plans | Gallery */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex flex-wrap gap-2 rounded-2xl border border-teal-950/10 bg-white p-2 shadow-card w-full sm:w-fit"
      >
        {(
          [
            { id: 'leads', label: 'Leads Panel', icon: Inbox },
            { id: 'plans', label: 'Trip Plans & Prices', icon: MapIcon },
            { id: 'gallery', label: 'Gallery Images', icon: Images },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                active
                  ? 'bg-teal-950 text-white shadow-sm'
                  : 'text-ink-soft hover:bg-canvas-soft hover:text-teal-950'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'plans' ? (
        <AdminPlansPanel />
      ) : activeTab === 'gallery' ? (
        <AdminGalleryPanel />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
                Customer Leads
              </h2>
              <p className="text-sm text-ink-muted">
                Track inquiries from the website, add advisor notes, and reply on WhatsApp.
              </p>
            </div>
            <button type="button" onClick={loadInquiries} className="btn-outline-dark !px-4 !py-2.5 w-fit">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {(['all', 'new', 'contacted', 'quoted', 'booked'] as const).map((key) => (
              <div
                key={key}
                className="rounded-2xl border border-teal-950/10 bg-white p-5 shadow-card space-y-1"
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

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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

          {fetchError && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-800">
              {fetchError}
            </div>
          )}

          {loading && items.length === 0 ? (
            <div className="rounded-3xl border border-teal-950/10 bg-white p-12 text-center text-sm text-ink-muted">
              <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-teal-600" aria-hidden="true" />
              Loading inquiries...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-teal-950/20 bg-white p-12 text-center space-y-2">
              <p className="font-editorial text-2xl text-teal-950">No inquiries yet</p>
              <p className="text-sm text-ink-muted">
                New trip requests from the website will appear here right away.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const waHref = `https://wa.me/91${item.phone}?text=${encodeURIComponent(
                  `Hi ${item.fullName}, this is TESCA Tourism following up on your ${item.destination} inquiry (${item.travelMonth}, ${item.travelers}).`
                )}`;
                const isSaving = savingId === item.id;

                return (
                  <article
                    key={item.id}
                    className="rounded-3xl border border-teal-950/10 bg-white p-6 shadow-card space-y-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-lg font-bold text-teal-950">
                            {item.fullName}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_BADGES[item.status]}`}
                          >
                            {item.status}
                          </span>
                          <span className="text-xs text-ink-muted">{formatDate(item.createdAt)}</span>
                        </div>
                        <p className="text-sm font-semibold text-teal-700">
                          {item.destination} • {item.travelType} • {item.travelMonth} • {item.travelers}
                        </p>
                        <p className="text-xs text-ink-soft">
                          Budget: <strong>{item.budget}</strong> • Mobile:{' '}
                          <strong>+91 {item.phone}</strong>
                          {item.email ? ` • ${item.email}` : ''}
                        </p>
                        {item.notes && (
                          <p className="mt-2 rounded-xl bg-canvas-soft px-3.5 py-2.5 text-xs sm:text-sm text-ink-soft leading-relaxed">
                            “{item.notes}”
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <AnimatedDropdown
                          variant="compact"
                          align="end"
                          ariaLabel={`Status for ${item.fullName}`}
                          value={item.status}
                          disabled={isSaving}
                          onValueChange={(val) =>
                            patchInquiry(item.id, { status: val as InquiryStatusValue })
                          }
                          options={INQUIRY_STATUSES.map((s) => ({ value: s, label: s }))}
                        />
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-whatsapp !px-4 !py-2.5 !text-xs"
                        >
                          <WhatsAppIcon className="h-4 w-4 shrink-0" />
                          WhatsApp
                        </a>
                        <ConfirmAlertDialog
                          title={`Delete lead for ${item.fullName}?`}
                          description={`This will permanently remove the ${item.destination} inquiry (+91 ${item.phone}) from your leads database. This action cannot be undone.`}
                          confirmLabel="Delete Lead"
                          triggerDisabled={isSaving}
                          triggerAriaLabel={`Delete lead for ${item.fullName}`}
                          triggerClassName="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition hover:bg-red-50 hover:border-red-300 active:scale-[0.95] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                          trigger={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                          onConfirm={() => deleteInquiryById(item.id)}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 border-t border-teal-950/8 pt-4 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={noteDrafts[item.id] ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Add internal advisor notes (quote sent, follow-up date, hotel option)..."
                        className="min-h-[42px] flex-1 rounded-xl border border-teal-950/12 bg-canvas px-3.5 text-xs sm:text-sm outline-none focus:border-teal-600"
                      />
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          patchInquiry(item.id, {
                            adminNotes: (noteDrafts[item.id] ?? '').trim() || null,
                          })
                        }
                        className="btn-outline-dark !min-h-[42px] !px-4 !py-2 !text-xs w-full sm:w-auto shrink-0"
                      >
                        {savedNoticeId === item.id ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            Saved
                          </>
                        ) : isSaving ? (
                          'Saving...'
                        ) : (
                          'Save Note'
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
