'use client';

import { useState, useEffect, useMemo } from 'react';
import { ArrowUpRight, Calendar, ShieldCheck } from 'lucide-react';
import { MorphLink } from './PhotoMorphProvider';
import { DestinationCardSkeleton } from './Skeleton';
import type { Destination, DestinationCategory } from '@/data/destinations';

interface Props {
  destinations: Destination[];
  initialFilter?: 'all' | DestinationCategory;
}

export default function DestinationExplorer({ destinations, initialFilter = 'all' }: Props) {
  const [filter, setFilter] = useState<'all' | DestinationCategory>(initialFilter);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const region = params.get('region');
    if (region === 'domestic' || region === 'international') {
      setFilter(region);
    }
  }, []);

  const handleFilterChange = (next: 'all' | DestinationCategory) => {
    if (next === filter) return;
    setSwitching(true);
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === 'all') url.searchParams.delete('region');
    else url.searchParams.set('region', next);
    window.history.replaceState(null, '', url.toString());
    window.setTimeout(() => setSwitching(false), 120);
  };

  const filtered = useMemo(() => {
    if (filter === 'all') return destinations;
    return destinations.filter((d) => d.category === filter);
  }, [destinations, filter]);

  const counts = useMemo(
    () => ({
      all: destinations.length,
      domestic: destinations.filter((d) => d.category === 'domestic').length,
      international: destinations.filter((d) => d.category === 'international').length,
    }),
    [destinations]
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-2.5">
        {(
          [
            { id: 'all', label: `All Trips (${counts.all})` },
            { id: 'domestic', label: `India (${counts.domestic})` },
            { id: 'international', label: `Abroad (${counts.international})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleFilterChange(tab.id)}
              aria-pressed={active}
              className={`min-h-[44px] rounded-full px-5 py-2.5 text-sm font-semibold transition-all active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                active
                  ? 'bg-teal-950 text-white shadow-sm'
                  : 'border border-teal-950/15 bg-white text-ink-soft hover:border-teal-600 hover:text-teal-700'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {switching ? (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: Math.min(filtered.length || 3, 6) }).map((_, i) => (
            <DestinationCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div
          key={filter}
          className="crossfade-in grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((dest) => (
            <MorphLink
              key={dest.slug}
              href={`/destinations/${dest.slug}`}
              morphSrc={dest.image}
              morphAlt={dest.imageAlt}
              className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-teal-950/10 bg-white shadow-[0_4px_24px_-8px_rgba(4,32,34,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-600/30 hover:shadow-[0_24px_48px_-16px_rgba(4,32,34,0.16)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-teal-950/10">
                <img
                  data-morph-source
                  src={dest.image}
                  alt={dest.imageAlt}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-teal-950/65 via-transparent to-teal-950/15" />

                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-900 shadow-xs backdrop-blur-sm">
                    {dest.category === 'domestic' ? 'India' : dest.country}
                  </span>
                  <span className="rounded-full bg-teal-950/75 px-3 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">
                    {dest.duration}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
                      {dest.regionLabel}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl font-medium leading-tight">
                      {dest.name}
                    </h3>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-all group-hover:bg-amber-500 group-hover:text-teal-950">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-ink-soft">{dest.tagline}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                      {dest.bestSeason}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                      {dest.visaStatus}
                    </span>
                  </div>
                </div>

                <div className="flex items-end justify-between border-t border-teal-950/8 pt-4">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                      Starting from
                    </span>
                    <span className="font-display text-2xl font-bold text-teal-950">
                      {dest.priceFrom}
                    </span>
                    <span className="ml-1 text-xs text-ink-muted">/ person</span>
                  </div>
                  <span className="text-sm font-bold text-teal-700 group-hover:text-amber-600 transition-colors">
                    See Trip →
                  </span>
                </div>
              </div>
            </MorphLink>
          ))}
        </div>
      )}
    </div>
  );
}
