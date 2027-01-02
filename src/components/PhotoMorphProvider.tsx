'use client';

import Link, { type LinkProps } from 'next/link';
import { createContext, useContext, type MouseEvent, type ReactNode } from 'react';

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

const NOOP = () => {};
const NOOP_MORPH_CONTEXT: MorphContextValue = {
  startMorphFromElement: NOOP,
  startMorphFromRect: NOOP,
  consumeMorphForHref: () => null,
  playMorphToTarget: NOOP,
};

const MorphContext = createContext<MorphContextValue | null>(NOOP_MORPH_CONTEXT);

export function PhotoMorphProvider({ children }: { children: ReactNode }) {
  return (
    <MorphContext.Provider value={NOOP_MORPH_CONTEXT}>
      {children}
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
  morphSrc: _morphSrc,
  morphAlt: _morphAlt,
  onClick,
  ...rest
}: MorphLinkProps) {
  return (
    <Link href={href} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}

export function DestinationHeroPhoto({
  slug: _slug,
  src,
  alt,
  className = '',
}: {
  slug: string;
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={1600}
      height={1000}
      fetchPriority="high"
      decoding="async"
      className={className}
    />
  );
}
