import type { HTMLAttributes } from 'react';

export function Skeleton({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton rounded-xl ${className}`}
      {...props}
    />
  );
}

export function DestinationCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-[1.75rem] border border-teal-950/10 bg-white shadow-[0_4px_24px_-8px_rgba(4,32,34,0.08)]"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
        <div className="space-y-3">
          <Skeleton className="h-4 w-11/12 rounded-md" />
          <Skeleton className="h-4 w-3/4 rounded-md" />
          <div className="flex gap-4 pt-1">
            <Skeleton className="h-3.5 w-28 rounded-full" />
            <Skeleton className="h-3.5 w-24 rounded-full" />
          </div>
        </div>
        <div className="flex items-end justify-between border-t border-teal-950/8 pt-4">
          <div className="space-y-1.5">
            <Skeleton className="h-2.5 w-16 rounded-full" />
            <Skeleton className="h-7 w-28 rounded-lg" />
          </div>
          <Skeleton className="h-4 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function DestinationGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading destinations" className="space-y-10">
      <div className="flex flex-wrap items-center gap-2.5">
        <Skeleton className="h-11 w-32 rounded-full" />
        <Skeleton className="h-11 w-24 rounded-full" />
        <Skeleton className="h-11 w-28 rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <DestinationCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function DestinationDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading destination details">
      <section className="relative min-h-[70vh] flex flex-col justify-end bg-teal-950 pt-32 pb-20 overflow-hidden">
        <div className="container-ed relative z-10 space-y-5">
          <div className="h-3 w-48 rounded-full bg-white/15 animate-pulse" />
          <div className="h-14 w-72 sm:w-96 rounded-2xl bg-white/20 animate-pulse" />
          <div className="h-5 w-full max-w-xl rounded-lg bg-white/15 animate-pulse" />
          <div className="h-4 w-48 rounded-full bg-amber-400/30 animate-pulse" />
        </div>
      </section>
      <section className="py-12 lg:py-20 bg-canvas">
        <div className="container-ed grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-3">
              <Skeleton className="h-6 w-32 rounded-full" />
              <Skeleton className="h-10 w-64 rounded-xl" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-10/12 rounded-md" />
            </div>
            <div className="rounded-3xl border border-teal-950/10 bg-white p-6 space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-6 w-16 rounded-md" />
                    <Skeleton className="h-5 w-48 sm:w-64 rounded-md" />
                  </div>
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-4">
            <div className="rounded-[2rem] border border-teal-950/10 bg-white p-7 space-y-5 shadow-card">
              <Skeleton className="h-3 w-24 rounded-full" />
              <Skeleton className="h-10 w-44 rounded-xl" />
              <Skeleton className="h-3 w-52 rounded-md" />
              <div className="space-y-3 border-y border-teal-950/8 py-4">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
              </div>
              <Skeleton className="h-11 w-full rounded-full" />
              <Skeleton className="h-11 w-full rounded-full" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function GalleryMasonrySkeleton() {
  return (
    <div role="status" aria-label="Loading gallery photos" className="space-y-6">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
        <Skeleton className="h-3.5 w-44 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="w-full sm:w-[calc(50%-0.75rem)] overflow-hidden rounded-3xl border border-teal-950/10 bg-white shadow-card"
          >
            <Skeleton className="aspect-[7/5] w-full rounded-none" />
            <div className="space-y-2 border-t border-teal-950/8 px-5 py-4">
              <Skeleton className="h-4 w-5/6 rounded-md" />
              <Skeleton className="h-3 w-24 rounded-full" />
              <Skeleton className="h-3 w-28 rounded-full pt-1" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPlansSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading trip plans"
      className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-3xl border border-teal-950/10 bg-white shadow-card flex flex-col"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-7 w-2/3 rounded-lg" />
              <Skeleton className="h-3.5 w-1/2 rounded-full" />
              <Skeleton className="h-5 w-28 rounded-md" />
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-teal-950/8">
              <Skeleton className="h-[38px] flex-1 rounded-full" />
              <Skeleton className="h-[38px] w-[38px] rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminGallerySkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading gallery photos"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-teal-950/10 bg-white shadow-card flex flex-col"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="p-4 space-y-3">
            <Skeleton className="h-4 w-3/4 rounded-md" />
            <div className="flex items-center gap-2 pt-2 border-t border-teal-950/8">
              <Skeleton className="h-[38px] flex-1 rounded-full" />
              <Skeleton className="h-[38px] w-[38px] rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminLeadsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading leads" className="space-y-4">
      <div className="hidden lg:block rounded-3xl border border-teal-950/10 bg-white shadow-card overflow-hidden">
        <div className="border-b border-teal-950/10 bg-canvas-soft px-5 py-4 flex items-center gap-6">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-3 w-20 rounded-full" />
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-3 w-24 rounded-full" />
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-3 w-20 rounded-full" />
          <Skeleton className="h-3 w-24 rounded-full ml-auto" />
        </div>
        <div className="divide-y divide-teal-950/8">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="px-5 py-4 flex items-center gap-6">
              <Skeleton className="h-4 w-4 rounded shrink-0" />
              <Skeleton className="h-4 w-28 rounded-md shrink-0" />
              <div className="space-y-1.5 w-40 shrink-0">
                <Skeleton className="h-5 w-32 rounded-full" />
                <Skeleton className="h-3 w-24 rounded-md" />
              </div>
              <div className="space-y-1.5 w-36 shrink-0">
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-3 w-20 rounded-full" />
              </div>
              <div className="space-y-1.5 w-44 shrink-0">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-3 w-36 rounded-md" />
              </div>
              <Skeleton className="h-8 w-28 rounded-full shrink-0" />
              <div className="flex items-center gap-1.5 ml-auto">
                <Skeleton className="h-[38px] w-28 rounded-full" />
                <Skeleton className="h-[38px] w-[38px] rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 lg:hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-3xl border border-teal-950/10 bg-white p-5 shadow-card space-y-4"
          >
            <div className="flex items-start gap-3">
              <Skeleton className="mt-1 h-4 w-4 rounded shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-40 rounded-md" />
                <Skeleton className="h-3.5 w-48 rounded-md" />
                <Skeleton className="h-3.5 w-36 rounded-md" />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-teal-950/8">
              <Skeleton className="h-[38px] w-28 rounded-full" />
              <Skeleton className="h-[38px] w-24 rounded-full" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-[42px] w-28 rounded-full" />
              <Skeleton className="h-[42px] flex-1 rounded-full" />
              <Skeleton className="h-[42px] w-[42px] rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
