'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface ScrollCameraStageProps {
  /** Media layer (e.g., high-priority hero <img> or DestinationHeroPhoto). */
  media: ReactNode;
  /** Lighting style for directional scrim overlays. */
  lighting?: 'hero' | 'low-key' | 'compact';
  className?: string;
  children: ReactNode;
}

const SCRIM_BY_LIGHTING: Record<NonNullable<ScrollCameraStageProps['lighting']>, string> = {
  hero:
    'linear-gradient(100deg, rgba(4,32,34,0.88) 0%, rgba(4,32,34,0.54) 48%, rgba(4,32,34,0.18) 100%), linear-gradient(0deg, rgba(4,32,34,0.92) 0%, rgba(4,32,34,0.20) 45%, rgba(4,32,34,0.36) 100%)',
  'low-key':
    'radial-gradient(65% 65% at 72% 32%, rgba(4,32,34,0.08) 0%, rgba(4,32,34,0.72) 85%), linear-gradient(0deg, rgba(4,32,34,0.94) 0%, rgba(4,32,34,0.32) 52%, rgba(4,32,34,0.48) 100%)',
  compact:
    'linear-gradient(105deg, rgba(4,32,34,0.90) 0%, rgba(4,32,34,0.68) 55%, rgba(4,32,34,0.34) 100%), linear-gradient(0deg, rgba(4,32,34,0.86) 0%, rgba(4,32,34,0.25) 60%, rgba(4,32,34,0.42) 100%)',
};

/**
 * Passive scroll-linked camera stage: gentle dolly zoom, subtle vertical drift,
 * optional type-in-scene decorative horizon word, and directional low-key scrim.
 * Never pins or hijacks scroll; respects prefers-reduced-motion.
 */
export function ScrollCameraStage({
  media,
  lighting = 'hero',
  className = '',
  children,
}: ScrollCameraStageProps) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const mediaScale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1, 1.1]);
  const mediaY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['0%', '9%']);
  const scrimDepth = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, 0.36]);

  return (
    <section
      ref={ref}
      className={`relative overflow-hidden bg-teal-950 text-white ${className}`}
    >
      {/* Camera-controlled media layer */}
      <motion.div
        style={{ scale: mediaScale, y: mediaY }}
        className="absolute inset-0 z-0 will-change-transform origin-center"
      >
        {media}
      </motion.div>

      {/* Directional low-key lighting scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{ background: SCRIM_BY_LIGHTING[lighting] }}
      />

      {/* Dynamic scroll-deepening vignette (keeps exit transition silky) */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          style={{ opacity: scrimDepth }}
          className="pointer-events-none absolute inset-0 z-[2] bg-teal-950"
        />
      )}

      {/* Crisp foreground content */}
      <div className="relative z-10 w-full">{children}</div>
    </section>
  );
}

interface ScrollCameraFrameProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}

/**
 * Scroll-scrubbed inline frame dolly (subtle zoom-out + counter-drift)
 * for editorial split photography.
 */
export function ScrollCameraFrame({
  src,
  alt,
  width,
  height,
  className = '',
}: ScrollCameraFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1.09, 1.0]);
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-3%', '3%']);

  return (
    <div
      ref={ref}
      className={`overflow-hidden rounded-[2rem] bg-teal-950/10 shadow-[0_28px_60px_-24px_rgba(4,32,34,0.22)] ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        style={{ scale, y }}
        className="h-full w-full object-cover will-change-transform"
      />
    </div>
  );
}
