'use client';

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

interface NavigationLoaderContextValue {
  start: (targetHref?: string) => void;
  stop: () => void;
  isLoading: boolean;
}

const NavigationLoaderContext = createContext<NavigationLoaderContextValue | null>(null);

function normalizeRoute(urlLike: string): string {
  try {
    const u = new URL(urlLike, window.location.origin);
    const path = u.pathname.replace(/\/+$/, '') || '/';
    return `${path}${u.search}`;
  } catch {
    return urlLike;
  }
}

function RouteChangeListener({ onRouteChange }: { onRouteChange: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = `${pathname ?? ''}?${searchParams?.toString() ?? ''}`;
  const prevKeyRef = useRef(key);

  useEffect(() => {
    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key;
      onRouteChange();
    }
  }, [key, onRouteChange]);

  return null;
}

export function NavigationLoaderProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const showTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const lastClickedRef = useRef<{ href: string; at: number } | null>(null);
  const pendingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (showTimerRef.current) {
      window.clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearTimers();
    pendingRef.current = false;
    setVisible(false);
    setPendingHref(null);
  }, [clearTimers]);

  const start = useCallback(
    (targetHref?: string) => {
      clearTimers();
      pendingRef.current = true;
      if (targetHref) setPendingHref(targetHref);

      // Show immediately after 50ms so instant cached hits don't flicker,
      // while any real load immediately shows the crisp round loader.
      showTimerRef.current = window.setTimeout(() => {
        if (pendingRef.current) setVisible(true);
      }, 50);

      // Safety auto-hide so loader can never get stuck
      safetyTimerRef.current = window.setTimeout(() => {
        stop();
      }, 8000);
    },
    [clearTimers, stop]
  );

  // Global internal link click interceptor:
  // 1) Shows simple round loader immediately during navigation
  // 2) Deduplicates accidental double-clicks on the same link within 1.2s
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) return;
      if (anchor.hasAttribute('download')) return;
      const targetAttr = anchor.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref) return;
      if (
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('javascript:')
      ) {
        return;
      }

      let parsed: URL;
      try {
        parsed = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (parsed.origin !== window.location.origin) return;

      const nextRoute = normalizeRoute(parsed.href);
      const currentRoute = normalizeRoute(window.location.href);
      if (nextRoute === currentRoute) return;

      // Guard accidental rapid double-click to the exact same page
      const now = performance.now();
      if (
        lastClickedRef.current &&
        lastClickedRef.current.href === nextRoute &&
        now - lastClickedRef.current.at < 1200
      ) {
        e.preventDefault();
        return;
      }
      lastClickedRef.current = { href: nextRoute, at: now };

      start(nextRoute);
    };

    const onPopState = () => {
      // Browser back/forward navigation completed or started
      stop();
    };

    document.addEventListener('click', onClick, false);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick, false);
      window.removeEventListener('popstate', onPopState);
      clearTimers();
    };
  }, [start, stop, clearTimers]);

  return (
    <NavigationLoaderContext.Provider
      value={{ start, stop, isLoading: visible || Boolean(pendingHref) }}
    >
      <Suspense fallback={null}>
        <RouteChangeListener onRouteChange={stop} />
      </Suspense>

      {children}

      {/* Minimal, non-blocking Apple-style round loader */}
      {visible && (
        <div
          role="status"
          aria-live="polite"
          aria-label="Opening page"
          className="pointer-events-none fixed inset-x-0 top-20 sm:top-24 z-[180] flex justify-center px-4 crossfade-in"
        >
          <div className="flex items-center gap-2.5 rounded-full border border-white/80 bg-white/88 px-4 py-2 shadow-[0_14px_38px_-10px_rgba(4,32,34,0.28)] backdrop-blur-xl">
            <span
              aria-hidden="true"
              className="h-4 w-4 shrink-0 rounded-full border-2 border-teal-600/20 border-t-teal-600 animate-spin"
            />
            <span className="text-xs font-bold tracking-wide text-teal-950">
              Opening…
            </span>
          </div>
        </div>
      )}
    </NavigationLoaderContext.Provider>
  );
}

export function useNavigationLoader() {
  return useContext(NavigationLoaderContext);
}
