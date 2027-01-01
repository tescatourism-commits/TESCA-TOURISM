'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import FlexCarousel, { type FlexCarouselHandle, type FlexCarouselItem } from './FlexCarousel';
import { usePhotoMorph } from './PhotoMorphProvider';
import { useNavigationLoader } from './NavigationLoader';
import type { Destination } from '@/data/destinations';

interface Props {
  destinations: Destination[];
}

export default function DestinationCarouselSection({ destinations }: Props) {
  const router = useRouter();
  const carouselRef = useRef<FlexCarouselHandle | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const morph = usePhotoMorph();
  const loader = useNavigationLoader();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const items: FlexCarouselItem[] = destinations.map((d) => ({
    src: d.image,
    alt: d.imageAlt,
    title: d.name,
    subtitle: `${d.duration} • From ${d.priceFrom}`,
    href: `/destinations/${d.slug}`,
  }));

  return (
    <div className="space-y-2 sm:space-y-4">
      <div ref={containerRef} className="relative h-[390px] w-full sm:h-[520px] lg:h-[560px]">
        <FlexCarousel
          ref={carouselRef}
          items={items}
          preset="liquid"
          intro="rise"
          fit="landscape"
          cardHeight={0.54}
          gap={isMobile ? 12 : 18}
          radius={isMobile ? 18 : 22}
          bend={isMobile ? 0.08 : undefined}
          tilt={isMobile ? 0 : undefined}
          dispersion={isMobile ? 0.1 : undefined}
          squeeze={isMobile ? 0.1 : 0.2}
          focusOnClick={false}
          captureWheel={!isMobile}
          autoplay
          interval={4.5}
          captions
          onSelect={(_, item) => {
            if (item.href) {
              const box = containerRef.current?.getBoundingClientRect();
              if (box && morph) {
                const cardH = box.height * 0.62;
                const cardW = Math.min(box.width * (isMobile ? 0.78 : 0.44), cardH * 1.45);
                morph.startMorphFromRect(
                  item.href,
                  {
                    top: box.top + (box.height - cardH) / 2,
                    left: box.left + (box.width - cardW) / 2,
                    width: cardW,
                    height: cardH,
                  },
                  item.src,
                  item.alt,
                  isMobile ? '18px' : '22px'
                );
              }
              loader?.start(item.href);
              router.push(item.href);
            }
          }}
        />

        {/* Subtle optical depth-of-field edge mask (zero WebGL overhead) */}
        <div
          aria-hidden="true"
          className="dof-edge-mask pointer-events-none hidden sm:block absolute inset-0 z-10"
        />

        {/* Desktop / tablet overlay arrows */}
        <button
          type="button"
          onClick={() => carouselRef.current?.prev()}
          aria-label="Previous destination"
          className="hidden sm:flex absolute left-6 lg:left-10 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-teal-950/65 text-white backdrop-blur-md transition hover:bg-amber-500 hover:text-teal-950 hover:border-amber-400 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => carouselRef.current?.next()}
          aria-label="Next destination"
          className="hidden sm:flex absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-teal-950/65 text-white backdrop-blur-md transition hover:bg-amber-500 hover:text-teal-950 hover:border-amber-400 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile controls cleanly below card so arrows never cover photos */}
      <div className="flex sm:hidden items-center justify-center gap-4 pt-1">
        <button
          type="button"
          onClick={() => carouselRef.current?.prev()}
          aria-label="Previous destination"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md active:scale-95 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => carouselRef.current?.next()}
          aria-label="Next destination"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md active:scale-95 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <p className="px-4 text-center text-xs font-medium text-white/70">
        <span className="sm:hidden">Swipe or tap arrows • Tap center card to view full trip</span>
        <span className="hidden sm:inline">
          Scroll wheel, drag, or tap arrows to browse • Click center card to view full trip
        </span>
      </p>
    </div>
  );
}
