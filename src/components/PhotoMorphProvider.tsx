'use client';

import Link, { type LinkProps } from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

export interface MorphSource {
  href: string;
  src: string;
  alt: string;
  rect: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  borderRadius: string;
  capturedAt: number;
}

interface MorphContextValue {
  startMorphFromElement: (href: string, el: HTMLElement | null, fallbackSrc?: string, fallbackAlt?: string) => void;
  startMorphFromRect: (
    href: string,
    rect: { top: number; left: number; width: number; height: number },
    src: string,
    alt?: string,
    borderRadius?: string
  ) => void;
  consumeMorphForHref: (href: string) => MorphSource | null;
  playMorphToTarget: (targetEl: HTMLElement, source: MorphSource) => void;
}

const MorphContext = createContext<MorphContextValue | null>(null);

function normalizeHref(href: string): string {
  return href.split('?')[0]?.split('#')[0]?.replace(/\/+$/, '') || '/';
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function PhotoMorphProvider({ children }: { children: ReactNode }) {
  const pendingRef = useRef<MorphSource | null>(null);
  const [overlay, setOverlay] = useState<{
    source: MorphSource;
    targetRect: { top: number; left: number; width: number; height: number };
    runId: number;
  } | null>(null);
  const overlayImgRef = useRef<HTMLImageElement | null>(null);
  const runIdRef = useRef(0);

  const startMorphFromRect = useCallback(
    (
      href: string,
      rect: { top: number; left: number; width: number; height: number },
      src: string,
      alt = '',
      borderRadius = '24px'
    ) => {
      if (prefersReducedMotion() || !src || rect.width < 20 || rect.height < 20) return;
      pendingRef.current = {
        href: normalizeHref(href),
        src,
        alt,
        rect: {
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        },
        borderRadius,
        capturedAt: performance.now(),
      };
    },
    []
  );

  const startMorphFromElement = useCallback(
    (href: string, el: HTMLElement | null, fallbackSrc?: string, fallbackAlt?: string) => {
      if (!el || prefersReducedMotion()) return;
      const img =
        el.tagName === 'IMG'
          ? (el as HTMLImageElement)
          : el.querySelector<HTMLImageElement>('img[data-morph-source]') ??
            el.querySelector<HTMLImageElement>('img');
      const rectSource = img ?? el;
      const rect = rectSource.getBoundingClientRect();
      const src = img?.currentSrc || img?.src || fallbackSrc || '';
      if (!src || rect.width < 20 || rect.height < 20) return;

      const style = window.getComputedStyle(rectSource);
      const parentStyle = rectSource.parentElement
        ? window.getComputedStyle(rectSource.parentElement)
        : null;
      const radius =
        style.borderRadius && style.borderRadius !== '0px'
          ? style.borderRadius
          : parentStyle?.borderRadius || '24px';

      startMorphFromRect(href, rect, src, img?.alt || fallbackAlt || '', radius);
    },
    [startMorphFromRect]
  );

  const consumeMorphForHref = useCallback((href: string): MorphSource | null => {
    const pending = pendingRef.current;
    if (!pending) return null;
    const isFresh = performance.now() - pending.capturedAt < 2500;
    const matches = normalizeHref(href) === pending.href;
    if (isFresh && matches) {
      pendingRef.current = null;
      return pending;
    }
    if (!isFresh) {
      pendingRef.current = null;
    }
    return null;
  }, []);

  const playMorphToTarget = useCallback((targetEl: HTMLElement, source: MorphSource) => {
    if (prefersReducedMotion()) return;
    const targetRect = targetEl.getBoundingClientRect();
    if (targetRect.width < 40 || targetRect.height < 40) return;

    runIdRef.current += 1;
    setOverlay({
      source,
      targetRect: {
        top: targetRect.top,
        left: targetRect.left,
        width: targetRect.width,
        height: targetRect.height,
      },
      runId: runIdRef.current,
    });
  }, []);

  useLayoutEffect(() => {
    if (!overlay || !overlayImgRef.current) return;
    const el = overlayImgRef.current;
    const { source, targetRect, runId } = overlay;

    // Apple critically damped fluid morph: animate exact screen rect + border radius
    const anim = el.animate(
      [
        {
          top: `${source.rect.top}px`,
          left: `${source.rect.left}px`,
          width: `${source.rect.width}px`,
          height: `${source.rect.height}px`,
          borderRadius: source.borderRadius,
          opacity: 1,
          boxShadow: '0 24px 64px -18px rgba(4, 32, 34, 0.35)',
        },
        {
          top: `${targetRect.top}px`,
          left: `${targetRect.left}px`,
          width: `${targetRect.width}px`,
          height: `${targetRect.height}px`,
          borderRadius: '0px',
          opacity: 1,
          boxShadow: '0 0 0 rgba(4, 32, 34, 0)',
        },
      ],
      {
        duration: 460,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    let fadeAnim: Animation | null = null;
    anim.finished
      .then(() => {
        if (runIdRef.current !== runId) return;
        fadeAnim = el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 160,
          easing: 'ease-out',
          fill: 'forwards',
        });
        return fadeAnim.finished;
      })
      .then(() => {
        if (runIdRef.current === runId) setOverlay(null);
      })
      .catch(() => {
        if (runIdRef.current === runId) setOverlay(null);
      });

    return () => {
      anim.cancel();
      fadeAnim?.cancel();
    };
  }, [overlay]);

  return (
    <MorphContext.Provider
      value={{
        startMorphFromElement,
        startMorphFromRect,
        consumeMorphForHref,
        playMorphToTarget,
      }}
    >
      {children}
      {overlay &&
        typeof document !== 'undefined' &&
        createPortal(
          <img
            ref={overlayImgRef}
            key={overlay.runId}
            src={overlay.source.src}
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed z-[200] object-cover will-change-[top,left,width,height,border-radius,opacity]"
            style={{
              top: overlay.source.rect.top,
              left: overlay.source.rect.left,
              width: overlay.source.rect.width,
              height: overlay.source.rect.height,
              borderRadius: overlay.source.borderRadius,
            }}
          />,
          document.body
        )}
    </MorphContext.Provider>
  );
}

export function usePhotoMorph() {
  return useContext(MorphContext);
}

interface MorphLinkProps extends LinkProps {
  className?: string;
  children: ReactNode;
  morphSrc?: string;
  morphAlt?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  'aria-label'?: string;
}

export function MorphLink({
  href,
  className,
  children,
  morphSrc,
  morphAlt,
  onClick,
  ...rest
}: MorphLinkProps) {
  const morph = usePhotoMorph();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const targetHref = typeof href === 'string' ? href : href.pathname || '';
    if (
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.button === 0 &&
      targetHref
    ) {
      morph?.startMorphFromElement(targetHref, e.currentTarget, morphSrc, morphAlt);
    }
    onClick?.(e);
  };

  return (
    <Link href={href} className={className} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}

export function DestinationHeroPhoto({
  slug,
  src,
  alt,
  className = '',
}: {
  slug: string;
  src: string;
  alt: string;
  className?: string;
}) {
  const morph = usePhotoMorph();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (!el || !morph) return;
    const source = morph.consumeMorphForHref(`/destinations/${slug}`);
    if (source) {
      morph.playMorphToTarget(el, source);
    }
  }, [slug, morph]);

  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={1600}
      height={1000}
      fetchPriority="high"
      onLoad={() => setLoaded(true)}
      className={`transition-opacity duration-200 ease-out ${
        loaded ? 'opacity-100' : 'opacity-90'
      } ${className}`}
    />
  );
}
