'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Database,
  Images,
  Inbox,
  LogOut,
  Mail,
  Map as MapIcon,
} from 'lucide-react';
import { UnsavedChangesProvider, useUnsavedChanges } from './UnsavedChangesGuard';
import { useNavigationLoader } from './NavigationLoader';
import type { StorageMode } from '@/lib/inquiries-store';

interface Props {
  storageMode: StorageMode;
  mailerConfigured: boolean;
  newLeadsCount: number;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: '/admin/leads', label: 'Leads Panel', match: '/admin/leads', icon: Inbox },
  { href: '/admin/trips', label: 'Trip Plans & Prices', match: '/admin/trips', icon: MapIcon },
  { href: '/admin/gallery', label: 'Gallery Images', match: '/admin/gallery', icon: Images },
] as const;

function AdminShellInner({ storageMode, mailerConfigured, newLeadsCount, children }: Props) {
  const pathname = usePathname() || '/admin/leads';
  const router = useRouter();
  const guard = useUnsavedChanges();
  const loader = useNavigationLoader();

  // Prefetch all admin sections once so switching feels instant
  useEffect(() => {
    router.prefetch('/admin/leads');
    router.prefetch('/admin/trips');
    router.prefetch('/admin/gallery');
  }, [router]);

  const go = (href: string) => {
    if (pathname === href) return;
    if (guard?.isDirty) {
      guard.navigate(href);
      return;
    }
    loader?.start(href);
    router.push(href);
  };

  const handleLogout = async () => {
    const doLogout = async () => {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.refresh();
    };
    if (guard?.isDirty) {
      guard.navigate('/admin/leads');
      return;
    }
    await doLogout();
  };

  return (
    <div className="space-y-8">
      {/* Standalone Admin Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => go('/admin/leads')}
            aria-label="TESCA Admin Home"
            className="shrink-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <img
              src="/images/tesca-tourism-logo.png"
              alt="TESCA Tourism"
              width={180}
              height={70}
              className="h-11 w-auto object-contain"
            />
          </button>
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

        <button
          type="button"
          onClick={handleLogout}
          className="btn-outline-dark !px-4 !py-2.5 w-fit active:scale-[0.97]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>

      {/* Multi-page Section Navigation */}
      <nav
        aria-label="Admin sections"
        className="flex flex-wrap gap-2 rounded-2xl border border-teal-950/10 bg-white p-2 shadow-card w-full sm:w-fit"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.match ||
            pathname.startsWith(`${item.match}/`) ||
            (item.match === '/admin/leads' && pathname === '/admin');
          const badge = item.match === '/admin/leads' ? newLeadsCount : 0;

          return (
            <button
              key={item.href}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => go(item.href)}
              className={`inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold transition active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                active
                  ? 'bg-teal-950 text-white shadow-sm'
                  : 'text-ink-soft hover:bg-canvas-soft hover:text-teal-950'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
              {badge > 0 && (
                <span
                  className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-amber-400 text-teal-950' : 'bg-amber-500 text-white'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="crossfade-in">{children}</div>
    </div>
  );
}

export default function AdminShell(props: Props) {
  return (
    <UnsavedChangesProvider>
      <AdminShellInner {...props} />
    </UnsavedChangesProvider>
  );
}
