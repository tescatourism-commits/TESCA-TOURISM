'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Check, ShieldCheck } from 'lucide-react';
import { MorphLink, usePhotoMorph } from './PhotoMorphProvider';
import WhatsAppIcon from './WhatsAppIcon';
import type { Destination } from '@/data/destinations';
import { buildWhatsAppUrl } from '@/data/site';

interface Props {
  destinations: Destination[];
}

export default function EditorialItinerary({ destinations }: Props) {
  const [selectedSlug, setSelectedSlug] = useState(destinations[0]?.slug ?? '');
  const active = destinations.find((d) => d.slug === selectedSlug) ?? destinations[0];
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const morph = usePhotoMorph();

  if (!active) return null;

  const waUrl = buildWhatsAppUrl(
    `Hi TESCA Tourism, I liked the ${active.name} (${active.duration}) trip plan on your website. Please share prices and open dates.`
  );

  return (
    <div className="space-y-8">
      <div
        role="tablist"
        aria-label="Preview sample trip plans"
        className="flex flex-wrap gap-2 pb-2"
      >
        {destinations.map((dest) => {
          const isSelected = dest.slug === active.slug;
          return (
            <button
              key={dest.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedSlug(dest.slug)}
              className={`min-h-[44px] rounded-full px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                isSelected
                  ? 'bg-teal-950 text-white shadow-sm'
                  : 'border border-teal-950/15 bg-white text-ink-soft hover:border-teal-600 hover:text-teal-700'
              }`}
            >
              {dest.name}
            </button>
          );
        })}
      </div>

      <div
        key={active.slug}
        role="tabpanel"
        className="crossfade-in grid grid-cols-1 gap-8 lg:grid-cols-12 rounded-[2rem] border border-teal-950/10 bg-white p-5 sm:p-8 lg:p-10 shadow-[0_24px_60px_-28px_rgba(4,32,34,0.16)]"
      >
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <MorphLink
              href={`/destinations/${active.slug}`}
              morphSrc={active.image}
              morphAlt={active.imageAlt}
              aria-label={`View full ${active.name} trip`}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-teal-950/10"
            >
              <img
                ref={heroImgRef}
                data-morph-source
                src={active.image}
                alt={active.imageAlt}
                width={800}
                height={600}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300">
                  {active.eyebrow}
                </p>
                <h3 className="font-editorial text-3xl font-medium mt-0.5">{active.name}</h3>
              </div>
            </MorphLink>

            <p className="text-sm leading-relaxed text-ink-soft">{active.editorialIntro}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-canvas-soft p-4 text-xs">
              <div>
                <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-ink-muted">
                  <Calendar className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  Best Time
                </span>
                <p className="mt-1 font-semibold text-teal-950">{active.bestSeason}</p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-ink-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                  Visa Help
                </span>
                <p className="mt-1 font-semibold text-teal-950">{active.visaStatus}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t border-teal-950/8 pt-5">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  Starting Price
                </span>
                <span className="font-display text-3xl font-bold text-teal-950">
                  {active.priceFrom}
                </span>
                <span className="ml-1.5 text-xs text-ink-muted">/ person</span>
              </div>
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 border border-amber-500/20">
                {active.duration}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp flex-1 !text-[13px]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                Ask on WhatsApp
              </a>
              <Link
                href={`/destinations/${active.slug}`}
                onClick={() => {
                  if (heroImgRef.current) {
                    morph?.startMorphFromElement(
                      `/destinations/${active.slug}`,
                      heroImgRef.current,
                      active.image,
                      active.imageAlt
                    );
                  }
                }}
                className="btn-outline-dark flex-1 !text-[13px]"
              >
                Full Trip Plan
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between lg:pl-6 lg:border-l lg:border-teal-950/8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
                Day-by-Day Plan
              </h4>
              <span className="text-xs font-medium text-ink-muted">
                {active.itinerary.length} easy days
              </span>
            </div>

            <ol className="divide-y divide-teal-950/8">
              {active.itinerary.slice(0, 6).map((step) => {
                const titleNorm = step.title.trim().replace(/\s+/g, ' ').toLowerCase();
                const summaryNorm = step.summary.trim().replace(/\s+/g, ' ').toLowerCase();
                const highlightNorm = step.highlight.trim().replace(/\s+/g, ' ').toLowerCase();
                const showSummary = Boolean(summaryNorm && summaryNorm !== titleNorm);
                const showHighlight = Boolean(
                  highlightNorm && highlightNorm !== titleNorm && (!showSummary || highlightNorm !== summaryNorm)
                );
                return (
                  <li
                    key={step.day}
                    className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:gap-4"
                  >
                    <div className="sm:col-span-2">
                      <span className="inline-block rounded-md bg-teal-50 px-2.5 py-1 text-[11px] font-bold tracking-wider text-teal-700 uppercase">
                        {step.day}
                      </span>
                    </div>
                    <div className="sm:col-span-10 space-y-1">
                      <h5 className="font-display text-[15px] font-bold text-ink">{step.title}</h5>
                      {showSummary && (
                        <p className="text-sm leading-relaxed text-ink-soft whitespace-pre-line">{step.summary}</p>
                      )}
                      {showHighlight && (
                        <p className="text-xs font-semibold text-amber-700">
                          Top spot: {step.highlight}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            {active.itinerary.length > 6 && (
              <p className="text-xs font-medium text-ink-muted pt-1">
                + {active.itinerary.length - 6} more day(s) on the full{' '}
                <Link
                  href={`/destinations/${active.slug}`}
                  className="font-bold text-teal-700 underline underline-offset-4 hover:text-amber-600"
                >
                  {active.name} trip page
                </Link>
                .
              </p>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-teal-600/15 bg-teal-50/50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal-800 mb-2">
              Trip highlights
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {active.highlights.slice(0, 4).map((h) => (
                <p key={h} className="flex items-start gap-2 text-xs text-ink-soft leading-snug">
                  <Check className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{h}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
