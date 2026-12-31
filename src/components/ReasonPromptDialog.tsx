'use client';

import { useEffect, useState } from 'react';
import { AlertDialog } from '@animate-ui/react/primitives/base-ui/alert-dialog';
import { Loader2 } from 'lucide-react';

interface ReasonPromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  placeholder: string;
  confirmLabel: string;
  onSubmit: (reason: string) => Promise<void>;
}

export default function ReasonPromptDialog({
  open,
  onOpenChange,
  title,
  description,
  placeholder,
  confirmLabel,
  onSubmit,
}: ReasonPromptDialogProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setReason('');
      setError(null);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = reason.trim();
    if (!cleaned) {
      setError('Please enter a short note or reason before saving.');
      return;
    }
    setPending(true);
    setError(null);
    try {
      await onSubmit(cleaned);
      onOpenChange(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-[100] bg-teal-950/42 backdrop-blur-md" />
        <AlertDialog.Viewport className="fixed inset-0 z-[101] flex items-center justify-center p-4">
          <AlertDialog.Popup
            from="top"
            className="w-full max-w-md rounded-[2rem] glass-panel p-6 sm:p-7 text-ink shadow-[0_32px_90px_-20px_rgba(4,32,34,0.48)] outline-none"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <AlertDialog.Title className="font-editorial text-2xl font-medium text-teal-950">
                  {title}
                </AlertDialog.Title>
                <AlertDialog.Description className="text-sm text-ink-soft leading-relaxed">
                  {description}
                </AlertDialog.Description>
              </div>

              <div className="space-y-1.5">
                <textarea
                  rows={3}
                  autoFocus
                  maxLength={500}
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={placeholder}
                  className="w-full rounded-xl border border-teal-950/15 bg-white/85 p-3.5 text-sm text-ink outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 resize-y"
                />
                {error && <p className="text-xs font-medium text-red-600">{error}</p>}
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
                <AlertDialog.Close
                  type="button"
                  disabled={pending}
                  className="btn-outline-dark !min-h-[44px] !px-5 !py-2 !text-sm"
                >
                  Cancel
                </AlertDialog.Close>
                <button
                  type="submit"
                  disabled={pending}
                  className="btn-primary !min-h-[44px] !px-6 !py-2 !text-sm disabled:opacity-60"
                >
                  {pending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : (
                    confirmLabel
                  )}
                </button>
              </div>
            </form>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
