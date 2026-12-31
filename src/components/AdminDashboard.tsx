'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Database,
  Images,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  Map as MapIcon,
} from 'lucide-react';
import AdminLeadsPanel from './AdminLeadsPanel';
import AdminPlansPanel from './AdminPlansPanel';
import AdminGalleryPanel from './AdminGalleryPanel';
import type { StorageMode } from '@/lib/inquiries-store';

interface Props {
  initialAuthenticated: boolean;
  authConfigured: boolean;
  storageMode: StorageMode;
  mailerConfigured: boolean;
}

type AdminTab = 'leads' | 'plans' | 'gallery';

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
  const [newLeadsCount, setNewLeadsCount] = useState(0);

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
        setLoginError(data.error ?? 'Sign-in failed.');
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
    setNewLeadsCount(0);
  };

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-sm items-center justify-center">
        <div className="w-full rounded-3xl border border-teal-950/10 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(4,32,34,0.16)] space-y-6">
          <div className="flex flex-col items-center space-y-3 text-center">
            <img
              src="/images/tesca-tourism-logo.png"
              alt="TESCA Tourism"
              width={200}
              height={78}
              className="h-12 w-auto object-contain"
            />
            <h1 className="font-editorial text-2xl font-medium text-teal-950">Sign in</h1>
          </div>

          {!authConfigured && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Login not configured
              </p>
              <p>
                Set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code>, and{' '}
                <code>SESSION_SECRET</code>.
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
            { id: 'leads', label: 'Leads Panel', icon: Inbox, badge: newLeadsCount },
            { id: 'plans', label: 'Trip Plans & Prices', icon: MapIcon, badge: 0 },
            { id: 'gallery', label: 'Gallery Images', icon: Images, badge: 0 },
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
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span
                  className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-amber-400 text-teal-950' : 'bg-amber-500 text-white'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === 'plans' ? (
        <AdminPlansPanel />
      ) : activeTab === 'gallery' ? (
        <AdminGalleryPanel />
      ) : (
        <AdminLeadsPanel
          onUnauthorized={() => setAuthenticated(false)}
          onNewCountChange={setNewLeadsCount}
        />
      )}
    </div>
  );
}
