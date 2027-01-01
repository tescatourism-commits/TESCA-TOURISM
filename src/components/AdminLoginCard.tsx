'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useToast } from './Toaster';

interface Props {
  authConfigured: boolean;
}

export default function AdminLoginCard({ authConfigured }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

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
        const msg = data.error ?? 'Sign-in failed.';
        setLoginError(msg);
        toast?.error(msg);
        return;
      }
      setPassword('');
      toast?.success('Signed in successfully.');
      router.refresh();
    } catch {
      const msg = 'Network error signing in.';
      setLoginError(msg);
      toast?.error(msg);
    } finally {
      setLoggingIn(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-sm items-center justify-center">
      <div className="crossfade-in w-full rounded-3xl border border-teal-950/10 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(4,32,34,0.16)] space-y-6">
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
