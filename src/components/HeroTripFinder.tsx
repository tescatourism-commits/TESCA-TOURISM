'use client';

import React, { useState } from 'react';
import { Calendar, Compass, MapPin, Users, ArrowRight } from 'lucide-react';
import AnimatedDropdown from './AnimatedDropdown';
import { buildWhatsAppUrl } from '@/data/site';

type TravelTab = 'international' | 'domestic' | 'custom';

const TAB_OPTIONS: { id: TravelTab; label: string; destinations: string[] }[] = [
  {
    id: 'international',
    label: 'Abroad',
    destinations: ['Thailand', 'Dubai', 'Singapore', 'China', 'Bali'],
  },
  {
    id: 'domestic',
    label: 'India (Domestic)',
    destinations: ['Shimla & Manali', 'Shimla & Mashobra', 'Kashmir Valley', 'Kerala / Goa (Custom)'],
  },
  {
    id: 'custom',
    label: 'Family / Group',
    destinations: ['Private Family Tour', 'Honeymoon Trip', 'Office Group Trip', 'Multi-Country Asia'],
  },
];

const MONTH_OPTIONS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
].map((m) => ({ value: m, label: m }));

const PEOPLE_OPTIONS = [
  { value: '2 Adults', label: '2 Adults' },
  { value: 'Family (3–4)', label: 'Family (3–4)' },
  { value: 'Group (5–8)', label: 'Group (5–8)' },
  { value: 'Large Group (9+)', label: '9+ Group' },
];

export default function HeroTripFinder() {
  const [activeTab, setActiveTab] = useState<TravelTab>('international');
  const [destination, setDestination] = useState('Thailand');
  const [month, setMonth] = useState('March');
  const [travelers, setTravelers] = useState('2 Adults');

  const currentTabConfig = TAB_OPTIONS.find((t) => t.id === activeTab)!;
  const destinationOptions = currentTabConfig.destinations.map((d) => ({ value: d, label: d }));

  const handleTabChange = (tab: TravelTab) => {
    setActiveTab(tab);
    const next = TAB_OPTIONS.find((t) => t.id === tab);
    if (next) setDestination(next.destinations[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = `Hi TESCA Tourism! I'm planning a ${currentTabConfig.label} trip to ${destination} in ${month} for ${travelers}. Please share simple trip options and prices.`;
    window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full rounded-[2rem] glass-panel p-3.5 sm:p-5 text-ink">
      <div
        role="tablist"
        aria-label="Trip Type"
        className="mb-3 flex flex-wrap gap-1.5 rounded-2xl bg-teal-950/6 p-1.5 backdrop-blur-md"
      >
        {TAB_OPTIONS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleTabChange(tab.id)}
              className={`min-h-[44px] flex-1 rounded-xl px-3 sm:px-3.5 py-2 text-center text-xs sm:text-[13px] font-bold leading-tight transition-all active:scale-[0.97] cursor-pointer sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                isSelected
                  ? 'bg-teal-950/92 text-white shadow-sm'
                  : 'text-teal-950/85 hover:bg-white/60 hover:text-teal-950'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-4 flex flex-col gap-1 rounded-2xl border border-white/65 bg-white/62 px-4 py-2.5 backdrop-blur-md transition-colors focus-within:border-teal-600 focus-within:bg-white/85 focus-within:ring-2 focus-within:ring-teal-600/15">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">
            <MapPin className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
            Destination
          </span>
          <AnimatedDropdown
            variant="finder"
            ariaLabel="Destination"
            value={destination}
            onValueChange={setDestination}
            options={destinationOptions}
          />
        </div>

        <div className="lg:col-span-3 flex flex-col gap-1 rounded-2xl border border-white/65 bg-white/62 px-4 py-2.5 backdrop-blur-md transition-colors focus-within:border-teal-600 focus-within:bg-white/85 focus-within:ring-2 focus-within:ring-teal-600/15">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">
            <Calendar className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            Travel Month
          </span>
          <AnimatedDropdown
            variant="finder"
            ariaLabel="Travel Month"
            value={month}
            onValueChange={setMonth}
            options={MONTH_OPTIONS}
          />
        </div>

        <div className="lg:col-span-2 flex flex-col gap-1 rounded-2xl border border-white/65 bg-white/62 px-4 py-2.5 backdrop-blur-md transition-colors focus-within:border-teal-600 focus-within:bg-white/85 focus-within:ring-2 focus-within:ring-teal-600/15">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">
            <Users className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
            People
          </span>
          <AnimatedDropdown
            variant="finder"
            ariaLabel="People"
            value={travelers}
            onValueChange={setTravelers}
            options={PEOPLE_OPTIONS}
          />
        </div>

        <button
          type="submit"
          className="lg:col-span-3 min-h-[54px] w-full rounded-2xl bg-teal-950 px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-teal-700 hover:shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Find My Trip</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
