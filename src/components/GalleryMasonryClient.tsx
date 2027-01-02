'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { MasonryItem } from './Masonry';

interface Props {
  items: MasonryItem[];
}

function getLayoutConfig(count: number): { containerClass: string; cardClass: string } {
  if (count <= 1) {
    return {
      containerClass: 'max-w-2xl mx-auto',
      cardClass: 'w-full',
    };
  }
  if (count === 2 || count === 4) {
    return {
      containerClass: 'max-w-5xl mx-auto',
      cardClass: 'w-full sm:w-[calc(50%-0.75rem)]',
    };
  }
  if (count === 3 || count === 5 || count === 6 || count === 9) {
    return {
      containerClass: 'max-w-full',
      cardClass: 'w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]',
    };
  }
  if (count === 8 || count === 12) {
    return {
      containerClass: 'max-w-full',
      cardClass: 'w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]',
    };
  }
  return {
    containerClass: 'max-w-full',
    cardClass: 'w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]',
  };
}

function getCardAspectRatio(item: MasonryItem): string {
  const w = item.width ?? 0;
  const h = item.height ?? 0;
  if (w > 0 && h > 0) {
    const ratio = w / h;
    const clamped = Math.min(1.8, Math.max(0.75, ratio));
    return `${clamped.toFixed(3)} / 1`;
  }
  return '7 / 5';
}

function GalleryCard({
  item,
  cardClass,
  onOpen,
  priority,
  buttonRef,
}: {
  item: MasonryItem;
  cardClass: string;
  onOpen: () => void;
  priority: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [item.img]);

  const title = item.title?.trim() ?? '';
  const description = item.description?.trim() ?? '';
  const showDesc =
    Boolean(description) && description.toLowerCase() !== title.toLowerCase();

  return (
    <article className={`${cardClass} flex`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={onOpen}
        aria-label={title || item.alt || 'View photo full size'}
        className="group flex w-full flex-col overflow-hidden rounded-3xl border border-teal-950/10 bg-white text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-teal-600/35 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 active:scale-[0.99] cursor-pointer"
      >
        {/* Clean photo frame — zero text overlay, shimmer skeleton until loaded */}
        <div
          className="relative w-full overflow-hidden bg-teal-950/5"
          style={{ aspectRatio: getCardAspectRatio(item) }}
        >
          {!loaded && (
            <div
              aria-hidden="true"
              className="skeleton absolute inset-0 rounded-none"
            />
          )}
          <img
            ref={imgRef}
            src={item.img}
            alt={item.alt ?? (title || 'TESCA Tourism gallery photo')}
            width={item.width || 1186}
            height={item.height || 840}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className={`h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.03] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Highlighted caption cleanly BELOW the image */}
        {(title || showDesc) && (
          <div className="flex flex-1 flex-col justify-between gap-2 border-t border-teal-950/8 bg-white px-5 py-4 transition-colors duration-200 group-hover:bg-teal-50/40">
            <div className="space-y-1">
              {title && (
                <h2 className="font-display text-sm sm:text-[15px] font-bold leading-snug text-teal-950 transition-colors group-hover:text-teal-700">
                  {title}
                </h2>
              )}
              {showDesc && (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                  {description}
                </p>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-teal-700/80 transition-colors group-hover:text-teal-700">
              View Full Photo
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        )}
      </button>
    </article>
  );
}

export default function GalleryMasonryClient({ items }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [lightboxLoaded, setLightboxLoaded] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastTriggerIndexRef = useRef<number | null>(null);

  const openItem = openIndex !== null ? items[openIndex] ?? null : null;

  const close = useCallback(() => {
    setOpenIndex(null);
  }, []);

  const step = useCallback(
    (delta: number) => {
      setOpenIndex((curr) => {
        if (curr === null || items.length < 2) return curr;
        return (curr + delta + items.length) % items.length;
      });
    },
    [items.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    setLightboxLoaded(false);
    lastTriggerIndexRef.current = openIndex;
  }, [openIndex]);

  useEffect(() => {
    if (openIndex === null) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    closeBtnRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (lastTriggerIndexRef.current !== null) {
        triggerRefs.current[lastTriggerIndexRef.current]?.focus({ preventScroll: true });
      }
    };
  }, [openIndex, close, step]);

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-teal-950/10 bg-white px-6 py-16 text-center shadow-card space-y-3">
        <p className="font-editorial text-2xl text-teal-950">Photos coming soon</p>
        <p className="text-sm text-ink-muted">
          We are updating our latest traveler moments. Browse our popular tour packages meanwhile.
        </p>
        <div className="pt-2">
          <Link href="/destinations" className="btn-primary">
            Explore Destinations
          </Link>
        </div>
      </div>
    );
  }

  const { containerClass, cardClass } = getLayoutConfig(items.length);

  return (
    <div className="space-y-6">
      <div className={`flex flex-wrap items-center justify-between gap-2 ${containerClass}`}>
        <p className="text-xs font-medium text-ink-muted">
          Click any photo to view full size
        </p>
        <span className="rounded-full border border-teal-950/10 bg-white px-3 py-1 text-[11px] font-bold text-teal-800">
          {items.length} {items.length === 1 ? 'Photo' : 'Photos'}
        </span>
      </div>

      <div className={`flex flex-wrap justify-center gap-6 ${containerClass}`}>
        {items.map((item, idx) => (
          <GalleryCard
            key={item.id}
            item={item}
            cardClass={cardClass}
            priority={idx < 4}
            onOpen={() => setOpenIndex(idx)}
            buttonRef={(el) => {
              triggerRefs.current[idx] = el;
            }}
          />
        ))}
      </div>

      {openItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={openItem.title || openItem.alt || 'Gallery photo'}
            className="fixed inset-0 z-[1000] flex flex-col items-center justify-center p-4 sm:p-8"
          >
            <div
              className="absolute inset-0 bg-teal-950/92 backdrop-blur-md"
              onClick={close}
              aria-hidden="true"
            />

            <button
              ref={closeBtnRef}
              type="button"
              onClick={close}
              aria-label="Close photo"
              className="fixed top-4 right-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md transition hover:bg-white/25 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                  className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md transition hover:bg-white/25 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                  className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md transition hover:bg-white/25 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                >
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}

            <div className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col items-center gap-4">
              <div className="relative flex max-h-[75vh] w-full items-center justify-center overflow-hidden rounded-2xl">
                {!lightboxLoaded && (
                  <div
                    aria-hidden="true"
                    className="skeleton h-[50vh] w-full max-w-3xl rounded-2xl"
                  />
                )}
                <img
                  src={openItem.img}
                  alt={openItem.alt ?? openItem.title ?? 'TESCA Tourism gallery photo'}
                  onLoad={() => setLightboxLoaded(true)}
                  onError={() => setLightboxLoaded(true)}
                  className={`max-h-[75vh] w-auto max-w-full rounded-2xl object-contain transition-opacity duration-200 ${
                    lightboxLoaded ? 'opacity-100' : 'opacity-0 absolute'
                  }`}
                />
              </div>

              {(openItem.title || openItem.description || openItem.url) && (
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl border border-white/15 bg-teal-950/80 px-5 py-3 text-center text-white backdrop-blur-md">
                  {openItem.title && (
                    <span className="text-sm font-semibold">{openItem.title}</span>
                  )}
                  {openItem.description && (
                    <span className="text-xs font-semibold text-amber-300">
                      {openItem.description}
                    </span>
                  )}
                  {openItem.url && (
                    <Link
                      href={openItem.url}
                      onClick={close}
                      className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300"
                    >
                      View trip
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
