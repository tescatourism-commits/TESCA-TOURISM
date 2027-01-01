'use client';

import { useState } from 'react';
import { FileCheck2, MessageCircleHeart, PlaneTakeoff, UtensilsCrossed } from 'lucide-react';

interface KitLayer {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: typeof FileCheck2;
  accent: string;
  restingClass: string;
  explodedClass: string;
}

const KIT_LAYERS: KitLayer[] = [
  {
    id: 'visa',
    step: '01',
    title: 'Passport & Visa File',
    subtitle: 'In-house China, Singapore & Dubai filing',
    badge: 'TESCA Visa',
    icon: FileCheck2,
    accent: 'bg-teal-950 text-amber-300',
    restingClass: '-translate-y-4 -rotate-3 scale-[0.94] opacity-90',
    explodedClass: '-translate-y-[116px] -rotate-1 scale-100 opacity-100',
  },
  {
    id: 'transport',
    step: '02',
    title: 'Flights & Private Cars',
    subtitle: 'Smart routes + airport pickup ready',
    badge: 'Transit',
    icon: PlaneTakeoff,
    accent: 'bg-teal-700 text-white',
    restingClass: '-translate-y-1.5 rotate-1 scale-[0.96] opacity-95',
    explodedClass: '-translate-y-[39px] rotate-1 scale-100 opacity-100',
  },
  {
    id: 'stay',
    step: '03',
    title: 'Hotels & Veg / Jain Meals',
    subtitle: 'Family-checked stays across every stop',
    badge: 'Stay & Food',
    icon: UtensilsCrossed,
    accent: 'bg-amber-500 text-teal-950',
    restingClass: 'translate-y-1.5 -rotate-1 scale-[0.98] opacity-98',
    explodedClass: 'translate-y-[39px] -rotate-1 scale-100 opacity-100',
  },
  {
    id: 'support',
    step: '04',
    title: '24/7 WhatsApp Desk',
    subtitle: '+91 99249 60609 live throughout the trip',
    badge: 'On-Trip Help',
    icon: MessageCircleHeart,
    accent: 'bg-emerald-600 text-white',
    restingClass: 'translate-y-4 rotate-1 scale-100 opacity-100',
    explodedClass: 'translate-y-[116px] rotate-0 scale-100 opacity-100',
  },
];

interface TripKitExplodedProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Interactive 4-layer exploded diagram showing what TESCA bundles under one roof.
 * Hover on desktop or tap/click to fan layers apart cleanly; collapses safely
 * for prefers-reduced-motion.
 */
export default function TripKitExploded({
  tone = 'dark',
  className = '',
}: TripKitExplodedProps) {
  const [expanded, setExpanded] = useState(false);

  const hintClass =
    tone === 'dark' ? 'text-white/65 hover:text-amber-300' : 'text-teal-800/75 hover:text-amber-700';

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={() => setExpanded(true)}
        onBlur={() => setExpanded(false)}
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse TESCA trip kit layers' : 'Expand TESCA trip kit layers'}
        className="group relative grid min-h-[310px] sm:min-h-[330px] w-full max-w-[340px] cursor-pointer place-items-center py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 rounded-3xl"
      >
        {/* Subtle studio glow behind the floating stack */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-6 rounded-full blur-3xl transition-opacity duration-500 ${
            tone === 'dark'
              ? 'bg-amber-400/18'
              : 'bg-teal-600/15'
          } ${expanded ? 'opacity-100' : 'opacity-50'}`}
        />

        {KIT_LAYERS.map((layer, idx) => {
          const Icon = layer.icon;
          const cardSurface =
            tone === 'dark'
              ? 'border-white/18 bg-white/95 text-teal-950 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.52)]'
              : 'border-teal-950/12 bg-white text-teal-950 shadow-[0_18px_38px_-14px_rgba(4,32,34,0.22)]';

          return (
            <div
              key={layer.id}
              style={{ zIndex: idx + 1 }}
              className={`col-start-1 row-start-1 flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none ${cardSurface} ${
                expanded ? layer.explodedClass : layer.restingClass
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${layer.accent}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-display text-sm font-bold text-teal-950">
                    {layer.title}
                  </span>
                  <span className="shrink-0 font-editorial text-xs font-semibold text-teal-700">
                    {layer.step}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] font-medium text-ink-soft">
                  {layer.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </button>

      <span className={`text-[11px] font-semibold tracking-wide transition-colors ${hintClass}`}>
        {expanded ? '4 layers included • Tap or move away to stack' : 'Hover or tap to inspect all 4 trip layers'}
      </span>
    </div>
  );
}
