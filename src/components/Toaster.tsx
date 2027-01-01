'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  tone?: ToastTone;
  duration?: number;
  action?: ToastAction;
}

interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
  duration: number;
  action?: ToastAction;
  leaving?: boolean;
}

interface ToastContextValue {
  show: (message: string, opts?: ToastOptions) => string;
  success: (message: string, opts?: Omit<ToastOptions, 'tone'>) => string;
  error: (message: string, opts?: Omit<ToastOptions, 'tone'>) => string;
  warning: (message: string, opts?: Omit<ToastOptions, 'tone'>) => string;
  info: (message: string, opts?: Omit<ToastOptions, 'tone'>) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const MAX_TOASTS = 4;

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const TONE_STYLES: Record<ToastTone, { icon: typeof CheckCircle2; iconClass: string; ringClass: string }> = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-400',
    ringClass: 'border-emerald-400/25',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-red-400',
    ringClass: 'border-red-400/35',
  },
  warning: {
    icon: TriangleAlert,
    iconClass: 'text-amber-400',
    ringClass: 'border-amber-400/30',
  },
  info: {
    icon: Info,
    iconClass: 'text-teal-300',
    ringClass: 'border-white/15',
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const timersRef = useRef<Map<string, number>>(new Map());
  const removeTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    setMounted(true);
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      removeTimersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current.clear();
      removeTimersRef.current.clear();
    };
  }, []);

  const dismiss = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }

    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, leaving: true } : t))
    );

    if (!removeTimersRef.current.has(id)) {
      const rt = window.setTimeout(() => {
        removeTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 180);
      removeTimersRef.current.set(id, rt);
    }
  }, []);

  const show = useCallback(
    (message: string, opts?: ToastOptions) => {
      const tone: ToastTone = opts?.tone ?? 'info';
      const duration = opts?.duration ?? (tone === 'error' ? 4600 : 3000);
      const id = makeId();

      const item: ToastItem = {
        id,
        message,
        tone,
        duration,
        action: opts?.action,
      };

      setToasts((prev) => [...prev.slice(-(MAX_TOASTS - 1)), item]);

      if (duration > 0) {
        const timer = window.setTimeout(() => dismiss(id), duration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [dismiss]
  );

  const api = useMemo<ToastContextValue>(
    () => ({
      show,
      success: (message, opts) => show(message, { ...opts, tone: 'success' }),
      error: (message, opts) => show(message, { ...opts, tone: 'error' }),
      warning: (message, opts) => show(message, { ...opts, tone: 'warning' }),
      info: (message, opts) => show(message, { ...opts, tone: 'info' }),
      dismiss,
    }),
    [show, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {mounted &&
        toasts.length > 0 &&
        createPortal(
          <div
            aria-label="Notifications"
            className="pointer-events-none fixed bottom-20 right-4 sm:bottom-5 sm:right-5 z-[190] flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm"
          >
            {toasts.map((t) => {
              const style = TONE_STYLES[t.tone];
              const Icon = style.icon;
              return (
                <div
                  key={t.id}
                  role={t.tone === 'error' ? 'alert' : 'status'}
                  aria-live={t.tone === 'error' ? 'assertive' : 'polite'}
                  className={`pointer-events-auto flex w-fit max-w-full items-center gap-2.5 rounded-2xl border ${style.ringClass} bg-teal-950/94 px-4 py-3 text-xs sm:text-[13px] font-medium text-white shadow-[0_18px_42px_-12px_rgba(4,32,34,0.48)] backdrop-blur-xl transition-all duration-200 ease-out motion-reduce:transition-none ${
                    t.leaving
                      ? 'opacity-0 translate-y-2 scale-95'
                      : 'opacity-100 translate-y-0 scale-100 crossfade-in'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${style.iconClass}`} aria-hidden="true" />
                  <span className="leading-snug break-words min-w-0">{t.message}</span>
                  {t.action && (
                    <button
                      type="button"
                      onClick={() => {
                        t.action?.onClick();
                        dismiss(t.id);
                      }}
                      className="ml-1 shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/25 active:scale-95 transition cursor-pointer"
                    >
                      {t.action.label}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => dismiss(t.id)}
                    aria-label="Dismiss notification"
                    className="ml-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/60 hover:bg-white/12 hover:text-white transition cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
