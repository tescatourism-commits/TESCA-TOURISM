import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page Not Found | TESCA Tourism',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="min-h-[75vh] flex items-center justify-center bg-canvas pt-24 pb-20">
      <div className="container-ed max-w-xl text-center space-y-6">
        <p className="font-editorial text-7xl sm:text-8xl font-medium text-amber-500">404</p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
          We couldn’t find that page.
        </h1>
        <p className="text-sm sm:text-base text-ink-soft">
          Head back home or browse our India and world holiday packages.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className="btn-primary">
            Back Home
          </Link>
          <Link href="/destinations" className="btn-outline-dark">
            See Destinations →
          </Link>
        </div>
      </div>
    </section>
  );
}
