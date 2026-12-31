'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-canvas pt-28 pb-20">
      <div className="container-ed max-w-lg text-center space-y-5">
        <span className="eyebrow">Something went wrong</span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
          We hit a brief detour.
        </h1>
        <p className="text-sm text-ink-soft leading-relaxed">
          Please try reloading this page. If it keeps happening, reach our Surat travel desk directly on WhatsApp or call +91 99249 60609.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button type="button" onClick={reset} className="btn-primary">
            Try Again
          </button>
          <Link href="/" className="btn-outline-dark">
            Back Home
          </Link>
        </div>
      </div>
    </section>
  );
}
