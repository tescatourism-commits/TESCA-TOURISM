'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface CurvedTextRibbonProps {
  text?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

const DEFAULT_TEXT =
  'Shimla  •  Manali  •  Kashmir  •  Thailand  •  Dubai  •  Singapore  •  China  •  Bali  •  ';

export default function CurvedTextRibbon({
  text = DEFAULT_TEXT,
  tone = 'light',
  className = '',
}: CurvedTextRibbonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const startOffset = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const repeated = `${text}${text}${text}${text}`;

  const textColor = tone === 'dark' ? '#f6a030' : '#055e60';
  const pathId = tone === 'dark' ? 'tesca-curve-dark' : 'tesca-curve-light';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none relative w-full overflow-hidden py-4 sm:py-6 ${className}`}
    >
      <svg
        viewBox="0 0 1440 130"
        className="block h-[76px] w-full sm:h-[100px] lg:h-[124px]"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <path
            id={pathId}
            d="M -200 92 Q 360 12 720 68 T 1640 52"
            fill="none"
          />
        </defs>

        <text
          fill={textColor}
          fontSize="16"
          fontWeight="600"
          letterSpacing="0.18em"
          style={{ textTransform: 'uppercase' }}
        >
          {reduced ? (
            <textPath href={`#${pathId}`} startOffset="-4%">
              {repeated}
            </textPath>
          ) : (
            <motion.textPath
              href={`#${pathId}`}
              startOffset={startOffset}
            >
              {repeated}
            </motion.textPath>
          )}
        </text>
      </svg>
    </div>
  );
}
