'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Calendar, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { MorphLink } from './PhotoMorphProvider';
import WhatsAppIcon from './WhatsAppIcon';
import { buildWhatsAppUrl } from '@/data/site';
import {
  searchDestinations,
  type SearchableDestination,
} from '@/lib/destination-search';

const QUICK_CHIPS = [
  'Snow',
  'Beach',
  'Honeymoon',
  'Family',
  'Under ₹30,000',
  'Short Break',
  'Abroad',
  'India',
];

interface Props {
  destinations: SearchableDestination[];
}

export default function HomeDestinationSearch({ destinations }: Props) {
  const [input, setInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [showPopularOnEmpty, setShowPopularOnEmpty] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(input);
      if (input.trim()) setShowPopularOnEmpty(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [input]);

  const outcome = useMemo(() => {
    const res = searchDestinations(destinations, debouncedQuery);
    if (res.mode === 'idle' && showPopularOnEmpty) {
      return {
        mode: 'popular' as const,
        query: '',
        results: [...destinations]
          .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
          .slice(0, 3),
        heading: 'Popular trips travelers love',
        reason: 'Type a place, vibe, or budget above — or start with one of these favorites.',
      };
    }
    return res;
  }, [destinations, debouncedQuery, showPopularOnEmpty]);

  const applyQuery = (value: string) => {
    setInput(value);
    setDebouncedQuery(value);
    setShowPopularOnEmpty(false);
    inputRef.current?.focus();
  };

  const clearSearch = () => {
    setInput('');
    setDebouncedQuery('');
    setShowPopularOnEmpty(false);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) {
      setShowPopularOnEmpty(true);
      inputRef.current?.focus();
      return;
    }
    setDebouncedQuery(input);
    setShowPopularOnEmpty(false);
  };

  const customWaUrl = outcome.query
    ? buildWhatsAppUrl(
        `Hi TESCA Tourism, I searched for "${outcome.query}" on your website. Please share matching or custom trip options.`
      )
    : '';

  return (
    <section
      id="search-trips"
      aria-label="Search destinations"
      className="bg-canvas pt-10 pb-6 lg:pt-14 lg:pb-8 scroll-mt-24"
    >
      <div className="container-ed">
        <div className="mx-auto max-w-4xl space-y-5">
          <div className="text-center space-y-1.5">
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
              Where do you want to <em className="italic text-teal-600">go next?</em>
            </h2>
            <p className="text-sm text-ink-muted">
              Search a destination, vibe, or budget — like Bali, snow, beach, Goa, or under ₹30,000.
            </p>
          </div>

          <form
            role="search"
            onSubmit={handleSubmit}
            className="relative flex items-center gap-1.5 rounded-full glass-input-bar p-1.5 pl-3.5 sm:pl-5 transition focus-within:ring-4 focus-within:ring-teal-600/15"
          >
            <Search
              className="hidden sm:block h-5 w-5 shrink-0 text-teal-700"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && input) {
                  e.preventDefault();
                  clearSearch();
                }
              }}
              aria-label="Search destinations, vibes, or budget"
              placeholder="Search Bali, snow, beach, Goa..."
              className="min-h-[46px] sm:min-h-[50px] w-full min-w-0 bg-transparent px-1.5 sm:px-3 text-sm sm:text-base text-ink placeholder:text-ink-muted/75 outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {input && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-canvas hover:text-teal-950 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="submit"
              className="inline-flex min-h-[46px] sm:min-h-[50px] shrink-0 items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-teal-950 px-4 sm:px-6 text-xs sm:text-sm font-bold text-white transition hover:bg-teal-700 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Search</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {QUICK_CHIPS.map((chip) => {
              const active = debouncedQuery.trim().toLowerCase() === chip.toLowerCase();
              return (
                <button
                  key={chip}
                  type="button"
                  aria-pressed={active}
                  onClick={() => applyQuery(active ? '' : chip)}
                  className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.96] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                    active
                      ? 'bg-teal-950 text-white shadow-xs'
                      : 'bg-white/65 text-ink-soft backdrop-blur-md border border-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_-6px_rgba(4,32,34,0.12)] hover:bg-white/90 hover:text-teal-800'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Search Results */}
        {outcome.mode !== 'idle' && (
          <div
            aria-live="polite"
            className="mt-8 space-y-5"
          >
            <div
              className={`flex flex-col gap-3 rounded-2xl px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
                outcome.mode === 'exact'
                  ? 'bg-teal-50/90 text-teal-950'
                  : 'bg-amber-50/95 text-teal-950'
              }`}
            >
              <div className="space-y-0.5">
                <p className="flex items-center gap-2 text-sm font-bold">
                  {outcome.mode !== 'exact' && (
                    <Sparkles className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  )}
                  {outcome.heading}
                </p>
                {outcome.reason && (
                  <p className="text-xs sm:text-sm text-ink-soft">{outcome.reason}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {outcome.mode !== 'exact' && outcome.query && (
                  <a
                    href={customWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp !min-h-[40px] !px-4 !py-2 !text-xs"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    Ask for &ldquo;{outcome.query}&rdquo;
                  </a>
                )}
                <button
                  type="button"
                  onClick={clearSearch}
                  className="btn-outline-dark !min-h-[40px] !px-4 !py-2 !text-xs"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="crossfade-in grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {outcome.results.map((dest) => (
                <MorphLink
                  key={dest.slug}
                  href={`/destinations/${dest.slug}`}
                  morphSrc={dest.image}
                  morphAlt={dest.imageAlt}
                  className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_28px_-12px_rgba(4,32,34,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-16px_rgba(4,32,34,0.18)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-teal-950/10">
                    <img
                      data-morph-source
                      src={dest.image}
                      alt={dest.imageAlt}
                      width={800}
                      height={600}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-teal-950/15" />

                    <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-900">
                        {dest.category === 'domestic' ? 'India' : dest.country}
                      </span>
                      <span className="rounded-full bg-teal-950/75 px-2.5 py-1 text-[10px] font-semibold text-amber-300 backdrop-blur-sm">
                        {dest.duration}
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/80">
                          {dest.regionLabel}
                        </p>
                        <h3 className="font-editorial text-2xl font-medium leading-tight">
                          {dest.name}
                        </h3>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition group-hover:bg-amber-500 group-hover:text-teal-950">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-2.5">
                      <p className="text-sm leading-relaxed text-ink-soft line-clamp-2">
                        {dest.tagline}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-ink-muted">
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

                    <div className="flex items-end justify-between pt-1">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                          Starting from
                        </span>
                        <span className="font-display text-xl font-bold text-teal-950">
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
          </div>
        )}
      </div>
    </section>
  );
}
