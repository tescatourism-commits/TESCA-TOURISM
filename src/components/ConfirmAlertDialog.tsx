'use client';

import { useState, type ReactNode } from 'react';
import { AlertDialog } from '@animate-ui/react/primitives/base-ui/alert-dialog';
import { AlertTriangle, Loader2 } from 'lucide-react';

interface ConfirmAlertDialogProps {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  from?: 'top' | 'bottom' | 'left' | 'right';
  trigger: ReactNode;
  triggerAriaLabel?: string;
  triggerClassName?: string;
  triggerDisabled?: boolean;
  onConfirm: () => Promise<void> | void;
}

export default function ConfirmAlertDialog({
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  from = 'top',
  trigger,
  triggerAriaLabel,
  triggerClassName,
  triggerDisabled = false,
  onConfirm,
}: ConfirmAlertDialogProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const handleConfirm = async () => {
    if (pending) return;
    setPending(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialog.Trigger
        type="button"
        disabled={triggerDisabled}
        aria-label={triggerAriaLabel}
        className={triggerClassName}
      >
        {trigger}
      </AlertDialog.Trigger>

      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-[100] bg-teal-950/42 backdrop-blur-md" />
        <AlertDialog.Viewport className="fixed inset-0 z-[101] flex items-center justify-center p-4">
          <AlertDialog.Popup
            from={from}
            className="w-full max-w-md rounded-[2rem] glass-panel p-6 sm:p-7 text-ink shadow-[0_32px_90px_-20px_rgba(4,32,34,0.48)] outline-none space-y-5"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600 border border-red-200">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <AlertDialog.Title className="font-editorial text-2xl font-medium text-teal-950 leading-tight">
                  {title}
                </AlertDialog.Title>
                <AlertDialog.Description className="text-sm leading-relaxed text-ink-soft">
                  {description}
                </AlertDialog.Description>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
              <AlertDialog.Close
                type="button"
                disabled={pending}
                className="btn-outline-dark !min-h-[44px] !px-5 !py-2 !text-sm disabled:opacity-50"
              >
                {cancelLabel}
              </AlertDialog.Close>
              <button
                type="button"
                disabled={pending}
                onClick={handleConfirm}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-red-600 px-6 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.97] disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                {pending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Deleting...
                  </>
                ) : (
                  confirmLabel
                )}
              </button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
