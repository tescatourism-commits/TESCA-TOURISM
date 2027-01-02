'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#faf9f6] text-[#132022] antialiased flex items-center justify-center p-6">
        <main className="max-w-lg w-full text-center space-y-5 rounded-3xl border border-[#042022]/10 bg-white p-8 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#067779]">
            Something went wrong
          </p>
          <h1 className="text-3xl font-semibold text-[#042022]">
            We hit a brief detour.
          </h1>
          <p className="text-sm leading-relaxed text-[#38494c]">
            Please try reloading the page. If this keeps happening, contact our Surat travel desk on WhatsApp or call +91 99249 60609.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-[#067779] px-6 py-3 text-sm font-semibold text-white cursor-pointer"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="rounded-full border border-[#042022]/20 bg-white px-6 py-3 text-sm font-semibold text-[#042022]"
            >
              Back Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
