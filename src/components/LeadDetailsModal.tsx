'use client';

import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Trash2,
  X,
} from 'lucide-react';
import AnimatedDropdown from './AnimatedDropdown';
import ConfirmAlertDialog from './ConfirmAlertDialog';
import WhatsAppTemplateMenu from './WhatsAppTemplateMenu';
import type { FollowupNoteEntry, InquiryRecord } from '@/lib/inquiries-store';
import {
  FOLLOWUP_OUTCOMES,
  type FollowupOutcome,
  type InquiryStatusValue,
} from '@/lib/validation';

export function getDestinationFlag(destination: string): string {
  const d = destination.toLowerCase();
  if (d.includes('shimla') || d.includes('manali') || d.includes('kashmir') || d.includes('kerala') || d.includes('goa') || d.includes('india')) return '🇮🇳';
  if (d.includes('thailand') || d.includes('krabi') || d.includes('phuket') || d.includes('bangkok')) return '🇹🇭';
  if (d.includes('dubai') || d.includes('uae') || d.includes('abu dhabi')) return '🇦🇪';
  if (d.includes('singapore')) return '🇸🇬';
  if (d.includes('china') || d.includes('beijing') || d.includes('shanghai')) return '🇨🇳';
  if (d.includes('bali') || d.includes('indonesia')) return '🇮🇩';
  if (d.includes('vietnam')) return '🇻🇳';
  if (d.includes('maldives')) return '🇲🇻';
  if (d.includes('europe') || d.includes('paris') || d.includes('swiss')) return '🇪🇺';
  return '🌍';
}

const STATUS_BADGE_STYLES: Record<InquiryStatusValue, string> = {
  new: 'bg-amber-50 text-amber-800 border-amber-300',
  contacted: 'bg-sky-50 text-sky-800 border-sky-300',
  quoted: 'bg-indigo-50 text-indigo-800 border-indigo-300',
  booked: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  archived: 'bg-slate-100 text-slate-600 border-slate-300',
};

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

interface Props {
  lead: InquiryRecord | null;
  onClose: () => void;
  onPatch: (
    id: string,
    payload: Record<string, unknown>,
    successMessage: string
  ) => Promise<boolean>;
}

export default function LeadDetailsModal({ lead, onClose, onPatch }: Props) {
  const [outcome, setOutcome] = useState<FollowupOutcome>('Connected - Interested');
  const [nextFollowup, setNextFollowup] = useState(getTomorrowIso());
  const [noteText, setNoteText] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [submittingNote, setSubmittingNote] = useState(false);

  const [editingEntry, setEditingEntry] = useState<FollowupNoteEntry | null>(null);
  const [editOutcome, setEditOutcome] = useState<FollowupOutcome>('Connected - Interested');
  const [editDate, setEditDate] = useState('');
  const [editText, setEditText] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [advisorNote, setAdvisorNote] = useState('');
  const [savingAdvisorNote, setSavingAdvisorNote] = useState(false);

  useEffect(() => {
    if (!lead) return;
    setOutcome('Connected - Interested');
    setNextFollowup(getTomorrowIso());
    setNoteText('');
    setNoteError(null);
    setEditingEntry(null);
    setAdvisorNote(lead.adminNotes ?? '');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [lead?.id, onClose]);

  useEffect(() => {
    if (lead) setAdvisorNote(lead.adminNotes ?? '');
  }, [lead?.adminNotes]);

  if (!lead) return null;

  const words = countWords(noteText);
  const editWords = countWords(editText);
  const history = Array.isArray(lead.followupHistory) ? lead.followupHistory : [];

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nextFollowup) {
      setNoteError('Please choose a next follow-up date.');
      return;
    }
    if (words < 3) {
      setNoteError(`Please write at least 3 words (currently ${words}).`);
      return;
    }
    setNoteError(null);
    setSubmittingNote(true);
    try {
      const ok = await onPatch(
        lead.id,
        {
          addFollowup: {
            note: noteText.trim(),
            outcome,
            nextFollowup,
          },
          ...(lead.status === 'new' ? { status: 'contacted' } : {}),
        },
        'Follow-up call note saved.'
      );
      if (ok) {
        setNoteText('');
        setNextFollowup(getTomorrowIso());
      }
    } finally {
      setSubmittingNote(false);
    }
  };

  const startEdit = (entry: FollowupNoteEntry) => {
    setEditingEntry(entry);
    const validOutcome = (FOLLOWUP_OUTCOMES as readonly string[]).includes(entry.outcome)
      ? (entry.outcome as FollowupOutcome)
      : 'Connected - Interested';
    setEditOutcome(validOutcome);
    setEditDate(entry.nextFollowup ?? getTomorrowIso());
    setEditText(entry.note);
    setEditError(null);
  };

  const handleSaveEdit = async () => {
    if (!editingEntry) return;
    if (!editDate) {
      setEditError('Next follow-up date is required.');
      return;
    }
    if (editWords < 3) {
      setEditError(`Note needs at least 3 words (currently ${editWords}).`);
      return;
    }
    setEditError(null);
    setSavingEdit(true);
    try {
      const ok = await onPatch(
        lead.id,
        {
          editFollowup: {
            id: editingEntry.id,
            note: editText.trim(),
            outcome: editOutcome,
            nextFollowup: editDate,
          },
        },
        'Follow-up note updated.'
      );
      if (ok) setEditingEntry(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSaveAdvisorNote = async () => {
    setSavingAdvisorNote(true);
    try {
      await onPatch(
        lead.id,
        { adminNotes: advisorNote.trim() || null },
        'Advisor note saved.'
      );
    } finally {
      setSavingAdvisorNote(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Lead details for ${lead.fullName}`}
    >
      <button
        type="button"
        aria-label="Close lead details"
        onClick={onClose}
        className="fixed inset-0 bg-teal-950/45 backdrop-blur-md cursor-default"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] glass-panel text-ink shadow-[0_32px_90px_-20px_rgba(4,32,34,0.45)] glass-enter">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-teal-950/10 bg-white/55 px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950 truncate">
                {lead.fullName}
              </h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_BADGE_STYLES[lead.status]}`}
              >
                {lead.status}
              </span>
            </div>
            <p className="text-xs font-medium text-ink-muted">
              Submitted {formatDateTime(lead.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal-950/15 bg-white text-ink-soft hover:bg-canvas hover:text-teal-950 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Structured Lead Info Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-teal-600/20 bg-teal-50/70 p-3.5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                Destination
              </span>
              <p className="flex items-center gap-2 text-sm font-bold text-teal-950">
                <span className="text-base">{getDestinationFlag(lead.destination)}</span>
                <span>{lead.destination}</span>
              </p>
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-amber-50/70 p-3.5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                Trip Style &amp; Budget
              </span>
              <p className="text-sm font-bold text-teal-950">
                {lead.travelType} • {lead.budget}
              </p>
            </div>

            <div className="rounded-2xl border border-teal-950/10 bg-white/85 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Mobile / WhatsApp
                </span>
                <WhatsAppTemplateMenu
                  name={lead.fullName}
                  phone={lead.phone}
                  destination={lead.destination}
                  travelMonth={lead.travelMonth}
                />
              </div>
              <a
                href={`tel:+91${lead.phone}`}
                className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-teal-950 hover:text-teal-700"
              >
                <Phone className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                +91 {lead.phone}
              </a>
            </div>

            <div className="rounded-2xl border border-teal-950/10 bg-white/85 p-3.5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                Email &amp; Travel Details
              </span>
              <p className="text-xs font-semibold text-teal-950">
                {lead.travelMonth} • {lead.travelers}
              </p>
              {lead.email ? (
                <a
                  href={`mailto:${lead.email}`}
                  className="inline-flex items-center gap-1.5 text-xs text-teal-700 hover:underline break-all"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {lead.email}
                </a>
              ) : (
                <p className="text-xs text-ink-muted">No email provided</p>
              )}
            </div>
          </div>

          {lead.notes && (
            <div className="rounded-2xl border border-teal-950/10 bg-white/85 p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                Customer Notes
              </span>
              <p className="text-sm text-ink-soft leading-relaxed whitespace-pre-wrap">
                “{lead.notes}”
              </p>
            </div>
          )}

          {lead.completionReason && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                {lead.status === 'booked' ? 'Booking Summary' : 'Close / Archive Reason'}
              </span>
              <p className="text-sm font-medium text-emerald-950">{lead.completionReason}</p>
            </div>
          )}

          {/* Quick Internal Advisor Note */}
          <div className="rounded-2xl border border-teal-950/10 bg-white/85 p-4 space-y-2.5">
            <label
              htmlFor="modal-advisor-note"
              className="block text-[10px] font-bold uppercase tracking-wider text-ink-muted"
            >
              Internal Advisor Summary
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="modal-advisor-note"
                type="text"
                value={advisorNote}
                onChange={(e) => setAdvisorNote(e.target.value)}
                placeholder="e.g. Prefers 4-star Jain hotel in Manali, budget flexible..."
                className="min-h-[42px] flex-1 rounded-xl border border-teal-950/12 bg-canvas px-3.5 text-sm outline-none focus:border-teal-600"
              />
              <button
                type="button"
                disabled={savingAdvisorNote}
                onClick={handleSaveAdvisorNote}
                className="btn-outline-dark !min-h-[42px] !px-4 !py-2 !text-xs shrink-0"
              >
                {savingAdvisorNote ? 'Saving...' : 'Save Note'}
              </button>
            </div>
          </div>

          {/* Log Call Discussion / Follow-Up Form */}
          <form
            onSubmit={handleAddNote}
            className="rounded-2xl border border-violet-200 bg-violet-50/75 p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-violet-900">
                Log Call Discussion / Follow-Up Note
              </h3>
              {lead.nextFollowupDate && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Next: {lead.nextFollowupDate}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                  Call Outcome *
                </span>
                <AnimatedDropdown
                  ariaLabel="Call outcome"
                  value={outcome}
                  onValueChange={(v) => setOutcome(v as FollowupOutcome)}
                  options={FOLLOWUP_OUTCOMES.map((o) => ({ value: o, label: o }))}
                />
              </div>

              <div>
                <label
                  htmlFor="followup-date"
                  className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-ink-soft"
                >
                  Next Follow-Up Date *
                </label>
                <input
                  id="followup-date"
                  type="date"
                  value={nextFollowup}
                  onChange={(e) => {
                    setNextFollowup(e.target.value);
                    if (noteError) setNoteError(null);
                  }}
                  className="min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-white px-3.5 text-sm font-medium text-ink outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="followup-text"
                className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-ink-soft"
              >
                Discussion Remarks * <span className="font-normal normal-case text-ink-muted">(min 3 words)</span>
              </label>
              <textarea
                id="followup-text"
                rows={2}
                value={noteText}
                onChange={(e) => {
                  setNoteText(e.target.value);
                  if (noteError) setNoteError(null);
                }}
                placeholder="e.g. Shared Shimla Manali 6N/7D quote; family will confirm dates by Friday."
                className="w-full rounded-xl border border-teal-950/15 bg-white p-3 text-sm text-ink outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15 resize-y"
              />
              <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-red-600 font-medium">{noteError ?? ''}</span>
                <span
                  className={`font-bold shrink-0 ${
                    words >= 3 ? 'text-emerald-700' : 'text-ink-muted'
                  }`}
                >
                  {words >= 3 ? (
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3 w-3" aria-hidden="true" /> {words} words
                    </span>
                  ) : (
                    `${words} / 3 words min`
                  )}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingNote}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-violet-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-violet-800 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {submittingNote ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving Note...
                </>
              ) : (
                'Save Call Note & Schedule Follow-Up'
              )}
            </button>
          </form>

          {/* Call History Timeline */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-950">
                Call History Timeline
              </h3>
              <span className="text-xs font-semibold text-ink-muted">
                {history.length} {history.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            {history.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-teal-950/15 bg-white/60 p-5 text-center text-xs text-ink-muted">
                No call notes logged yet. Add the first follow-up note above.
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.map((entry) => {
                  const isEditingThis = editingEntry?.id === entry.id;
                  return (
                    <div
                      key={entry.id}
                      className="rounded-2xl border border-teal-950/10 bg-white/90 p-4 space-y-2.5 shadow-xs"
                    >
                      {isEditingThis ? (
                        <div className="space-y-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700">
                            Edit Follow-Up Note
                          </p>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <AnimatedDropdown
                              ariaLabel="Edit call outcome"
                              value={editOutcome}
                              onValueChange={(v) => setEditOutcome(v as FollowupOutcome)}
                              options={FOLLOWUP_OUTCOMES.map((o) => ({ value: o, label: o }))}
                            />
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-canvas px-3 text-sm outline-none focus:border-violet-600"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full rounded-xl border border-teal-950/15 bg-canvas p-3 text-sm outline-none focus:border-violet-600 resize-y"
                          />
                          {editError && <p className="text-xs font-medium text-red-600">{editError}</p>}
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingEntry(null)}
                              className="btn-outline-dark !min-h-[38px] !px-4 !py-1.5 !text-xs"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={savingEdit}
                              onClick={handleSaveEdit}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-violet-700 px-4 py-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
                            >
                              {savingEdit ? 'Saving...' : 'Save Changes'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-900">
                                {entry.outcome}
                              </span>
                              <span className="text-[11px] font-medium text-ink-muted">
                                {formatDateTime(entry.timestamp)}
                              </span>
                              {entry.editedAt && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] italic text-ink-muted">
                                  edited
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEdit(entry)}
                                aria-label="Edit follow-up note"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-violet-50 hover:text-violet-700 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <ConfirmAlertDialog
                                title="Delete this call note?"
                                description="This follow-up entry will be permanently removed from the call history timeline."
                                confirmLabel="Delete Note"
                                triggerAriaLabel="Delete follow-up note"
                                triggerClassName="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                trigger={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                                onConfirm={async () => {
                                  await onPatch(
                                    lead.id,
                                    { deleteFollowupId: entry.id },
                                    'Follow-up note deleted.'
                                  );
                                }}
                              />
                            </div>
                          </div>

                          <p className="text-sm text-ink-soft leading-relaxed whitespace-pre-wrap">
                            {entry.note}
                          </p>

                          {entry.nextFollowup && (
                            <p className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800">
                              <Calendar className="h-3 w-3" aria-hidden="true" />
                              Next follow-up: {entry.nextFollowup}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-teal-950/10 bg-white/55 px-5 py-3.5 sm:px-6">
          <button type="button" onClick={onClose} className="btn-outline-dark !min-h-[42px] !px-5 !py-2 !text-xs">
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
