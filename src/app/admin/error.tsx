'use client';

import Link from 'next/link';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-teal-950/10 bg-white p-8 sm:p-10 text-center shadow-card space-y-5">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 border border-red-200">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
          Something went wrong
        </h2>
        <p className="text-sm text-ink-soft leading-relaxed">
          We couldn’t load this admin page right now. Please try again — your saved data is safe.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3 pt-1">
        <button type="button" onClick={reset} className="btn-primary !min-h-[42px] !px-5 !py-2 !text-xs">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try Again
        </button>
        <Link href="/admin/leads" className="btn-outline-dark !min-h-[42px] !px-5 !py-2 !text-xs">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Leads
        </Link>
      </div>
    </div>
  );
}
