'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { ItineraryDay } from '@/data/destinations';

interface Props {
  steps: ItineraryDay[];
}

function norm(value?: string): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function getDistinctDayDetails(step: ItineraryDay) {
  const titleNorm = norm(step.title);
  const summary = step.summary.trim();
  const highlight = step.highlight.trim();
  const summaryNorm = norm(summary);
  const highlightNorm = norm(highlight);

  const showSummary = Boolean(summaryNorm && summaryNorm !== titleNorm);
  const showHighlight = Boolean(
    highlightNorm && highlightNorm !== titleNorm && (!showSummary || highlightNorm !== summaryNorm)
  );

  return {
    summary: showSummary ? summary : '',
    highlight: showHighlight ? highlight : '',
    hasDetails: showSummary || showHighlight,
  };
}

export default function ItineraryAccordion({ steps }: Props) {
  // Open the first day that actually has extra details by default
  const firstExpandable = steps.findIndex((s) => getDistinctDayDetails(s).hasDetails);
  const [openIndex, setOpenIndex] = useState<number | null>(
    firstExpandable >= 0 ? firstExpandable : null
  );

  const toggle = (idx: number) => {
    setOpenIndex((current) => (current === idx ? null : idx));
  };

  return (
    <div className="divide-y divide-teal-950/10 rounded-3xl border border-teal-950/10 bg-white px-4 sm:px-6 shadow-card">
      {steps.map((step, i) => {
        const { summary, highlight, hasDetails } = getDistinctDayDetails(step);
        const isOpen = hasDetails && openIndex === i;
        const panelId = `itinerary-panel-${i}`;
        const buttonId = `itinerary-trigger-${i}`;

        return (
          <div key={`${step.day}-${i}`} className="py-3.5 sm:py-4">
            {hasDetails ? (
              <>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(i)}
                  className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-3 py-2 text-left transition-all duration-200 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                    isOpen
                      ? 'ring-1 ring-teal-600/30 bg-teal-50/35'
                      : 'hover:bg-canvas-soft/70'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                    <span
                      className={`w-fit shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                        isOpen ? 'bg-teal-100/80 text-teal-800' : 'bg-teal-50 text-teal-700'
                      }`}
                    >
                      {step.day}
                    </span>
                    <span className="font-display text-base sm:text-lg font-bold text-teal-950 leading-snug">
                      {step.title}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-250 ease-out ${
                      isOpen
                        ? 'rotate-45 border-teal-950 bg-teal-950 text-white shadow-xs'
                        : 'rotate-0 border-teal-950/15 bg-white text-teal-700'
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-3 pt-3 pb-1 sm:pl-[92px] space-y-2">
                      {summary && (
                        <p className="text-sm leading-relaxed text-ink-soft whitespace-pre-line">
                          {summary}
                        </p>
                      )}
                      {highlight && (
                        <p className="text-xs font-semibold text-amber-700">
                          Top spot: {highlight}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex min-h-[48px] w-full items-center gap-4 rounded-2xl px-3 py-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                  <span className="w-fit shrink-0 rounded-md bg-teal-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    {step.day}
                  </span>
                  <span className="font-display text-base sm:text-lg font-bold text-teal-950 leading-snug">
                    {step.title}
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
