'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const FooterAdventureScene = dynamic(() => import('./FooterAdventureScene'), {
  ssr: false,
});

export default function FooterAdventureLoader() {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    // Respect Data Saver mode on slow mobile connections
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    const scheduleMount = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleHandle = win.requestIdleCallback(() => setShouldMount(true), { timeout: 600 });
      } else {
        timeoutHandle = window.setTimeout(() => setShouldMount(true), 120);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          scheduleMount();
          io.disconnect();
        }
      },
      { rootMargin: '280px' }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        window.clearTimeout(timeoutHandle);
      }
    };
  }, []);

  return (
    <div
      ref={sentinelRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
    >
      {shouldMount && <FooterAdventureScene />}
    </div>
  );
}
