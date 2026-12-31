'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import FoldSend from './FoldSend';
import AnimatedDropdown from './AnimatedDropdown';
import { SITE, buildWhatsAppUrl } from '@/data/site';
import {
  formatInquirySummary,
  inquirySchema,
  type InquiryFields,
} from '@/lib/validation';

interface Props {
  defaultDestination?: string;
}

interface SubmissionReceipt {
  id: string;
  emailSent: boolean;
  whatsappUrl: string;
  mailtoUrl: string;
  storageMode: string;
}

type FormState = Omit<InquiryFields, 'idempotencyKey'>;

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function TripInquiryForm({ defaultDestination = 'Shimla & Manali' }: Props) {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    phone: '',
    email: '',
    destination: defaultDestination,
    travelType: 'Family Holiday',
    travelMonth: 'Next 2–3 Months',
    travelers: '2 Adults',
    budget: '₹30,000 – ₹60,000 / person',
    notes: '',
  });
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const pendingReceiptRef = useRef<SubmissionReceipt | null>(null);

  useEffect(() => {
    setIdempotencyKey(makeUuid());
    const param = new URLSearchParams(window.location.search).get('destination');
    if (param) {
      setForm((prev) => ({ ...prev, destination: param }));
    }
  }, []);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (serverError) setServerError(null);
  };

  const submitInquiry = async () => {
    const parsed = inquirySchema.safeParse({
      ...form,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof FormState, string>> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof FormState;
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      });
      setErrors(nextErrors);
      setServerError('Please check the highlighted fields and try again.');
      throw new Error('Validation failed');
    }

    setErrors({});
    setServerError(null);

    const response = await fetch('/api/inquiries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      body: JSON.stringify(parsed.data),
    });

    const data = (await response.json().catch(() => ({}))) as {
      id?: string;
      emailSent?: boolean;
      whatsappUrl?: string;
      mailtoUrl?: string;
      storageMode?: string;
      error?: string;
      fieldErrors?: Partial<Record<keyof FormState, string>>;
    };

    if (!response.ok) {
      if (data.fieldErrors) setErrors(data.fieldErrors);
      const message =
        data.error ?? 'Something went wrong saving your request. Please try again.';
      setServerError(message);
      throw new Error(message);
    }

    const fallbackSummary = formatInquirySummary(form);
    pendingReceiptRef.current = {
      id: data.id ?? 'received',
      emailSent: Boolean(data.emailSent),
      storageMode: data.storageMode ?? 'postgres',
      whatsappUrl: data.whatsappUrl ?? buildWhatsAppUrl(fallbackSummary),
      mailtoUrl:
        data.mailtoUrl ??
        `mailto:${SITE.email}?subject=${encodeURIComponent(
          `Trip Inquiry: ${form.destination} (${form.fullName})`
        )}&body=${encodeURIComponent(fallbackSummary)}`,
    };
  };

  if (receipt) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-3xl border border-emerald-600/20 bg-emerald-50/70 p-8 sm:p-10 text-center space-y-5"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h3 className="font-editorial text-3xl font-medium text-teal-950">
            Got it — we’re on it!
          </h3>
          <p className="mx-auto max-w-md text-sm text-ink-soft leading-relaxed">
            {receipt.emailSent
              ? 'We saved your trip details and emailed our Surat team. Want a faster reply (under 30 mins)? Message us on WhatsApp below.'
              : 'We saved your trip details for our Surat team. Tap WhatsApp or Email below for a quick reply.'}
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-800/70">
            Ref ID: {receipt.id.slice(0, 8)}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <a
            href={receipt.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            Send on WhatsApp ({SITE.phoneDisplay})
          </a>
          <a href={receipt.mailtoUrl} className="btn-outline-dark">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Open in Email
          </a>
        </div>

        <button
          type="button"
          onClick={() => {
            setReceipt(null);
            pendingReceiptRef.current = null;
            setIdempotencyKey(makeUuid());
          }}
          className="text-xs font-semibold text-teal-700 underline underline-offset-4 hover:text-teal-950 cursor-pointer"
        >
          Plan another trip
        </button>
      </div>
    );
  }

  const fallbackSummary = formatInquirySummary(form);
  const directWaUrl = buildWhatsAppUrl(fallbackSummary);

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      noValidate
      className="rounded-3xl border border-teal-950/10 bg-white p-5 sm:p-9 shadow-[0_20px_50px_-24px_rgba(4,32,34,0.14)] space-y-5"
    >
      <div className="space-y-1">
        <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
          Plan your trip
        </h3>
        <p className="text-sm text-ink-muted">
          Tell us where you want to go — we’ll send a simple plan and clear ₹ price.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
          <div className="space-y-1.5">
            <p className="font-medium">{serverError}</p>
            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-emerald-700 underline underline-offset-4"
            >
              Send on WhatsApp instead →
            </a>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="inq-name" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            Full Name *
          </label>
          <input
            id="inq-name"
            type="text"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            placeholder="e.g. Rajesh Patel"
            aria-invalid={Boolean(errors.fullName)}
            className="min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
          />
          {errors.fullName && <p className="text-xs font-medium text-red-600">{errors.fullName}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-phone" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            WhatsApp / Mobile *
          </label>
          <input
            id="inq-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            value={form.phone}
            onChange={(e) => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile number"
            aria-invalid={Boolean(errors.phone)}
            className="min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
          />
          {errors.phone && <p className="text-xs font-medium text-red-600">{errors.phone}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-email" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            Email (Optional)
          </label>
          <input
            id="inq-email"
            type="email"
            autoComplete="email"
            value={form.email ?? ''}
            onChange={(e) => update('email', e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className="min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
          />
          {errors.email && <p className="text-xs font-medium text-red-600">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-dest" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            Where To? *
          </label>
          <AnimatedDropdown
            id="inq-dest"
            value={form.destination}
            onValueChange={(val) => update('destination', val)}
            options={[
              { value: 'Shimla & Manali', label: 'Shimla & Manali (Himachal)' },
              { value: 'Shimla & Mashobra', label: 'Shimla & Mashobra' },
              { value: 'Kashmir Valley', label: 'Kashmir Valley (Dal Lake & Gulmarg)' },
              { value: 'Thailand', label: 'Thailand (Krabi & Bangkok)' },
              { value: 'Dubai', label: 'Dubai (UAE)' },
              { value: 'Singapore', label: 'Singapore' },
              { value: 'China', label: 'China (Beijing & Shanghai)' },
              { value: 'Bali', label: 'Bali (Indonesia)' },
              { value: 'Custom Multi-Destination', label: 'Other (Kerala / Europe / Custom)' },
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-type" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            Trip Type
          </label>
          <AnimatedDropdown
            id="inq-type"
            value={form.travelType}
            onValueChange={(val) => update('travelType', val as FormState['travelType'])}
            options={[
              { value: 'Family Holiday', label: 'Family Holiday' },
              { value: 'Honeymoon', label: 'Honeymoon' },
              { value: 'Friends / Group', label: 'Friends / Group' },
              { value: 'Corporate / MICE', label: 'Office / Group Tour' },
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-month" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            Travel Month
          </label>
          <input
            id="inq-month"
            type="text"
            value={form.travelMonth}
            onChange={(e) => update('travelMonth', e.target.value)}
            placeholder="e.g. December 2026 / Diwali"
            className="min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
          />
          {errors.travelMonth && (
            <p className="text-xs font-medium text-red-600">{errors.travelMonth}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-travelers" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            How Many People?
          </label>
          <AnimatedDropdown
            id="inq-travelers"
            value={form.travelers}
            onValueChange={(val) => update('travelers', val)}
            options={[
              { value: '2 Adults', label: '2 Adults' },
              { value: 'Family (3–4)', label: 'Family (3–4)' },
              { value: 'Family (5–7)', label: 'Family (5–7)' },
              { value: 'Group (8–15)', label: 'Group (8–15)' },
              { value: 'Large Group (16+)', label: 'Large Group (16+)' },
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-budget" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            Budget Per Person
          </label>
          <AnimatedDropdown
            id="inq-budget"
            value={form.budget}
            onValueChange={(val) => update('budget', val)}
            options={[
              { value: 'Under ₹30,000 / person', label: 'Under ₹30,000 / person' },
              { value: '₹30,000 – ₹60,000 / person', label: '₹30,000 – ₹60,000 / person' },
              { value: '₹60,000 – ₹1,00,000 / person', label: '₹60,000 – ₹1,00,000 / person' },
              { value: 'Luxury (₹1L+ / person)', label: 'Luxury (₹1L+ / person)' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inq-notes" className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          Anything Else? (Jain food, flights, hotel choice)
        </label>
        <textarea
          id="inq-notes"
          rows={3}
          maxLength={500}
          value={form.notes ?? ''}
          onChange={(e) => update('notes', e.target.value)}
          placeholder="Share any special requests for your trip..."
          className="w-full rounded-xl border border-teal-950/15 bg-canvas p-4 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 resize-y"
        />
        {errors.notes && <p className="text-xs font-medium text-red-600">{errors.notes}</p>}
      </div>

      <div className="flex flex-col items-center gap-3 pt-1">
        <FoldSend
          onSend={submitInquiry}
          onSuccess={() => {
            if (pendingReceiptRef.current) {
              setReceipt(pendingReceiptRef.current);
            }
          }}
          label="Send Trip Inquiry"
          pendingLabel="Sending"
          successLabel="Inquiry Sent"
          retryLabel="Check & Try Again"
          background="#042022"
          color="#faf9f6"
          successColor="#8cd8b6"
          errorColor="#f6a030"
          width={230}
          height={52}
          className="max-w-full"
          radius={999}
          foldDuration={480}
          flightDuration={570}
          resetDelay={1100}
        />
        <p className="text-center text-xs text-ink-muted">
          Call or WhatsApp <strong>{SITE.phoneDisplay}</strong> • <strong>{SITE.email}</strong>
        </p>
      </div>
    </form>
  );
}
