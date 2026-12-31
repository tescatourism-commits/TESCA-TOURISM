'use client';

import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import FlexCarousel, { type FlexCarouselHandle, type FlexCarouselItem } from './FlexCarousel';
import type { Destination } from '@/data/destinations';

interface Props {
  destinations: Destination[];
}

export default function DestinationCarouselSection({ destinations }: Props) {
  const router = useRouter();
  const carouselRef = useRef<FlexCarouselHandle | null>(null);

  const items: FlexCarouselItem[] = destinations.map((d) => ({
    src: d.image,
    alt: d.imageAlt,
    title: d.name,
    subtitle: `${d.duration} • From ${d.priceFrom}`,
    href: `/destinations/${d.slug}`,
  }));

  return (
    <div className="space-y-4">
      <div className="relative h-[430px] w-full sm:h-[520px] lg:h-[560px]">
        <FlexCarousel
          ref={carouselRef}
          items={items}
          preset="liquid"
          intro="rise"
          fit="landscape"
          cardHeight={0.54}
          gap={18}
          radius={22}
          squeeze={0.2}
          focusOnClick={false}
          captureWheel
          autoplay
          interval={4.5}
          captions
          onSelect={(_, item) => {
            if (item.href) router.push(item.href);
          }}
        />

        <button
          type="button"
          onClick={() => carouselRef.current?.prev()}
          aria-label="Previous destination"
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-teal-950/65 text-white backdrop-blur-md transition hover:bg-amber-500 hover:text-teal-950 hover:border-amber-400 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => carouselRef.current?.next()}
          aria-label="Next destination"
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-teal-950/65 text-white backdrop-blur-md transition hover:bg-amber-500 hover:text-teal-950 hover:border-amber-400 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <p className="text-center text-xs font-medium text-white/70">
        Scroll wheel, drag, or tap arrows to browse • Click center card to view full trip
      </p>
    </div>
  );
}
