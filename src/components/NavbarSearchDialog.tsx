'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Calendar, Search, Sparkles, X } from 'lucide-react';
import { MorphLink } from './PhotoMorphProvider';
import WhatsAppIcon from './WhatsAppIcon';
import { DESTINATIONS } from '@/data/destinations';
import { buildWhatsAppUrl } from '@/data/site';
import {
  searchDestinations,
  type SearchableDestination,
} from '@/lib/destination-search';

const INITIAL_ITEMS: SearchableDestination[] = DESTINATIONS.map((d) => ({
  slug: d.slug,
  name: d.name,
  regionLabel: d.regionLabel,
  country: d.country,
  category: d.category,
  featured: d.featured,
  tagline: d.tagline,
  duration: d.duration,
  priceFrom: d.priceFrom,
  bestSeason: d.bestSeason,
  visaStatus: d.visaStatus,
  idealFor: d.idealFor,
  image: d.image,
  imageAlt: d.imageAlt,
  highlights: d.highlights,
}));

const QUICK_CHIPS = ['Snow', 'Beach', 'Honeymoon', 'Family', 'Under ₹30,000', 'Short Break', 'Goa'];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function NavbarSearchDialog({ open, onClose }: Props) {
  const [items, setItems] = useState<SearchableDestination[]>(INITIAL_ITEMS);
  const [loadedLive, setLoadedLive] = useState(false);
  const [input, setInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    if (!loadedLive) {
      const controller = new AbortController();
      fetch('/api/destinations', { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { items?: SearchableDestination[] } | null) => {
          if (data?.items?.length) {
            setItems(data.items);
          }
          setLoadedLive(true);
        })
        .catch(() => {
          // Keep static fallback items silently if offline/aborted
        });
      return () => {
        controller.abort();
        document.body.style.overflow = prevOverflow;
        window.clearTimeout(focusTimer);
        document.removeEventListener('keydown', onKeyDown);
      };
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, loadedLive, onClose]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(input), 140);
    return () => window.clearTimeout(timer);
  }, [input]);

  const outcome = useMemo(() => {
    const res = searchDestinations(items, debouncedQuery);
    if (res.mode === 'idle') {
      return {
        mode: 'idle' as const,
        query: '',
        results: [...items]
          .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
          .slice(0, 4),
        heading: 'Popular destinations',
        reason: undefined,
      };
    }
    return res;
  }, [items, debouncedQuery]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedQuery(input);
    inputRef.current?.focus();
  };

  const applyChip = (chip: string) => {
    setInput(chip);
    setDebouncedQuery(chip);
    inputRef.current?.focus();
  };

  const clear = () => {
    setInput('');
    setDebouncedQuery('');
    inputRef.current?.focus();
  };

  const waUrl = outcome.query
    ? buildWhatsAppUrl(
        `Hi TESCA Tourism, I searched for "${outcome.query}" on your website. Please share matching or custom trip options.`
      )
    : '';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-16 sm:pt-24 pb-8"
      role="dialog"
      aria-modal="true"
      aria-label="Search destinations"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="fixed inset-0 bg-teal-950/38 backdrop-blur-md cursor-default"
      />

      {/* Search Panel */}
      <div className="relative z-10 w-full max-w-3xl max-h-[82vh] flex flex-col overflow-hidden rounded-[2rem] glass-panel text-ink glass-enter">
        <div className="p-4 sm:p-5 space-y-3 bg-white/42 border-b border-white/60">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
              Search Trips
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search dialog"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-teal-950/12 text-ink-soft hover:bg-canvas hover:text-teal-950 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form
            role="search"
            onSubmit={handleSubmit}
            className="flex items-center gap-1.5 rounded-full border border-teal-950/15 bg-canvas p-1.5 pl-3 sm:pl-4 transition focus-within:border-teal-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-teal-600/12"
          >
            <Search className="hidden sm:block h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Search destinations, vibes, or budget"
              placeholder="Bali, Shimla, snow, Goa..."
              className="min-h-[44px] w-full min-w-0 bg-transparent px-1.5 sm:px-2 text-sm sm:text-base text-ink placeholder:text-ink-muted/75 outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {input && (
              <button
                type="button"
                onClick={clear}
                aria-label="Clear search"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-teal-50 hover:text-teal-950 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="submit"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-teal-950 px-3.5 sm:px-5 text-xs sm:text-sm font-bold text-white transition hover:bg-teal-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Search</span>
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_CHIPS.map((chip) => {
              const active = debouncedQuery.trim().toLowerCase() === chip.toLowerCase();
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => applyChip(active ? '' : chip)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-teal-950 text-white'
                      : 'bg-canvas text-ink-soft hover:bg-teal-50 hover:text-teal-800'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5 space-y-4" aria-live="polite">
          <div
            className={`flex flex-col gap-2.5 rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
              outcome.mode === 'related' || outcome.mode === 'popular'
                ? 'bg-amber-50 text-teal-950'
                : 'bg-teal-50/80 text-teal-950'
            }`}
          >
            <div className="space-y-0.5">
              <p className="flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                {(outcome.mode === 'related' || outcome.mode === 'popular') && (
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                )}
                {outcome.heading}
              </p>
              {outcome.reason && (
                <p className="text-xs text-ink-soft">{outcome.reason}</p>
              )}
            </div>
            {(outcome.mode === 'related' || outcome.mode === 'popular') && outcome.query && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp !min-h-[36px] !px-3.5 !py-1.5 !text-xs w-fit shrink-0"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                Ask on WhatsApp
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {outcome.results.map((dest) => (
              <MorphLink
                key={dest.slug}
                href={`/destinations/${dest.slug}`}
                morphSrc={dest.image}
                morphAlt={dest.imageAlt}
                onClick={onClose}
                className="group flex items-center gap-3.5 rounded-2xl bg-white/75 backdrop-blur-md border border-white/70 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_18px_-10px_rgba(4,32,34,0.14)] transition hover:-translate-y-0.5 hover:bg-white/92 hover:shadow-[0_14px_28px_-12px_rgba(4,32,34,0.2)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <img
                  data-morph-source
                  src={dest.image}
                  alt={dest.imageAlt}
                  width={96}
                  height={84}
                  className="h-[78px] w-[88px] shrink-0 rounded-xl object-cover bg-teal-950/10"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700 truncate">
                        {dest.category === 'domestic' ? 'India' : dest.country} • {dest.duration}
                      </p>
                      <h3 className="font-editorial text-lg font-medium text-teal-950 truncate leading-tight">
                        {dest.name}
                      </h3>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-amber-600 transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-amber-600" aria-hidden="true" />
                      {dest.bestSeason}
                    </span>
                    <span className="font-bold text-teal-950">
                      {dest.priceFrom}
                      <span className="font-normal text-ink-muted"> / person</span>
                    </span>
                  </div>
                </div>
              </MorphLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
