'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { AlertDialog } from '@animate-ui/react/primitives/base-ui/alert-dialog';
import { AlertTriangle, FileDown, Trash2 } from 'lucide-react';
import { useNavigationLoader } from './NavigationLoader';
import { useToast } from './Toaster';

export interface DirtyRegistration {
  isDirty: boolean;
  label?: string;
  onSaveDraft: () => void | Promise<void>;
  onDiscard: () => void;
}

interface GuardContextValue {
  register: (reg: DirtyRegistration | null) => void;
  navigate: (href: string) => void;
  back: (fallbackHref: string) => void;
  isDirty: boolean;
}

const UnsavedChangesContext = createContext<GuardContextValue | null>(null);

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const loader = useNavigationLoader();
  const toast = useToast();
  const regRef = useRef<DirtyRegistration | null>(null);
  const [dirtyState, setDirtyState] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const sentinelPushedRef = useRef(false);
  const allowPopRef = useRef(false);

  const register = useCallback((reg: DirtyRegistration | null) => {
    regRef.current = reg;
    setDirtyState(Boolean(reg?.isDirty));
  }, []);

  // Guard browser refresh / tab close
  useEffect(() => {
    if (!dirtyState) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirtyState]);

  // Guard browser Back / Forward button with a history sentinel
  useEffect(() => {
    if (!dirtyState) {
      sentinelPushedRef.current = false;
      return;
    }

    if (!sentinelPushedRef.current) {
      window.history.pushState({ __tescaDirtySentinel: true }, '', window.location.href);
      sentinelPushedRef.current = true;
    }

    const onPopState = () => {
      if (allowPopRef.current) {
        allowPopRef.current = false;
        return;
      }
      if (!regRef.current?.isDirty) return;

      // Stay on current page and ask user
      window.history.pushState({ __tescaDirtySentinel: true }, '', window.location.href);
      pendingActionRef.current = () => {
        allowPopRef.current = true;
        sentinelPushedRef.current = false;
        window.history.go(-2);
      };
      setDialogOpen(true);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [dirtyState]);

  const requestAction = useCallback((action: () => void) => {
    if (regRef.current?.isDirty) {
      pendingActionRef.current = action;
      setDialogOpen(true);
      return;
    }
    action();
  }, []);

  const navigate = useCallback(
    (href: string) => {
      requestAction(() => {
        if (sentinelPushedRef.current) {
          sentinelPushedRef.current = false;
        }
        loader?.start(href);
        router.push(href);
      });
    },
    [requestAction, router, loader]
  );

  const back = useCallback(
    (fallbackHref: string) => {
      requestAction(() => {
        if (sentinelPushedRef.current) {
          sentinelPushedRef.current = false;
        }
        loader?.start(fallbackHref);
        router.push(fallbackHref);
      });
    },
    [requestAction, router, loader]
  );

  const handleSaveDraft = async () => {
    if (!regRef.current || savingDraft) return;
    setSavingDraft(true);
    try {
      await regRef.current.onSaveDraft();
      toast?.info('Saved to draft.');
      setDialogOpen(false);
      setDirtyState(false);
      regRef.current = null;
      const act = pendingActionRef.current;
      pendingActionRef.current = null;
      act?.();
    } finally {
      setSavingDraft(false);
    }
  };

  const handleDiscard = () => {
    const reg = regRef.current;
    reg?.onDiscard();
    toast?.info('Changes discarded.');
    setDialogOpen(false);
    setDirtyState(false);
    regRef.current = null;
    const act = pendingActionRef.current;
    pendingActionRef.current = null;
    act?.();
  };

  const handleCancel = () => {
    pendingActionRef.current = null;
    setDialogOpen(false);
  };

  return (
    <UnsavedChangesContext.Provider
      value={{ register, navigate, back, isDirty: dirtyState }}
    >
      {children}

      <AlertDialog.Root
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open && !savingDraft) handleCancel();
        }}
      >
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="fixed inset-0 z-[120] bg-teal-950/42 backdrop-blur-md" />
          <AlertDialog.Viewport className="fixed inset-0 z-[121] flex items-center justify-center p-4">
            <AlertDialog.Popup
              from="top"
              className="w-full max-w-md rounded-[2rem] glass-panel p-6 sm:p-7 text-ink shadow-[0_32px_90px_-20px_rgba(4,32,34,0.48)] outline-none space-y-5"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 border border-amber-200">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <AlertDialog.Title className="font-editorial text-2xl font-medium text-teal-950 leading-tight">
                    Unsaved changes
                  </AlertDialog.Title>
                  <AlertDialog.Description className="text-sm leading-relaxed text-ink-soft">
                    You have unsaved edits{regRef.current?.label ? ` on “${regRef.current.label}”` : ''}.
                    Would you like to save them as a draft, discard your changes, or stay here?
                  </AlertDialog.Description>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={handleSaveDraft}
                  className="btn-primary w-full justify-center !min-h-[46px] disabled:opacity-60"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  {savingDraft ? 'Saving Draft...' : 'Save to Draft & Leave'}
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={savingDraft}
                    onClick={handleDiscard}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-red-600 transition hover:bg-red-50 hover:border-red-300 active:scale-[0.97] cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Discard Changes
                  </button>
                  <button
                    type="button"
                    disabled={savingDraft}
                    onClick={handleCancel}
                    className="btn-outline-dark !min-h-[44px] !px-4 !py-2 !text-xs sm:!text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </UnsavedChangesContext.Provider>
  );
}

export function useUnsavedChanges() {
  return useContext(UnsavedChangesContext);
}
