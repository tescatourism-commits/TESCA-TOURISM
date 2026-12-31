import { NextResponse } from 'next/server';
import { SITE, buildWhatsAppUrl } from '@/data/site';
import { createInquiry, getStorageMode } from '@/lib/inquiries-store';
import { sendInquiryEmail } from '@/lib/mailer';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  formatInquirySummary,
  inquirySchema,
  uuidParamSchema,
} from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`inquiry:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in a few minutes or message us on WhatsApp.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { error: 'Please check the highlighted fields.', fieldErrors },
      { status: 400 }
    );
  }

  const headerKey = request.headers.get('idempotency-key')?.trim();
  let idempotencyKey = parsed.data.idempotencyKey;
  if (headerKey) {
    const validHeader = uuidParamSchema.safeParse(headerKey);
    if (!validHeader.success) {
      return NextResponse.json({ error: 'Invalid Idempotency-Key header (must be UUID).' }, { status: 400 });
    }
    idempotencyKey = validHeader.data;
  }

  try {
    const { record, duplicate } = await createInquiry(parsed.data, idempotencyKey);
    const mailResult = duplicate
      ? { sent: false, skipped: true }
      : await sendInquiryEmail(record);

    const summary = formatInquirySummary(parsed.data);
    const whatsappUrl = buildWhatsAppUrl(summary);
    const mailtoUrl = `mailto:${SITE.email}?subject=${encodeURIComponent(
      `Trip Inquiry: ${parsed.data.destination} (${parsed.data.fullName})`
    )}&body=${encodeURIComponent(summary)}`;

    return NextResponse.json(
      {
        id: record.id,
        duplicate,
        storageMode: getStorageMode(),
        emailSent: mailResult.sent,
        emailSkipped: Boolean(mailResult.skipped),
        summary,
        whatsappUrl,
        mailtoUrl,
      },
      { status: duplicate ? 200 : 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        {
          error:
            'Our inquiry database is being finalized. Please send your quote directly on WhatsApp or email below.',
        },
        { status: 503 }
      );
    }
    console.error('[api/inquiries] Unexpected error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      { error: 'Could not save your inquiry right now. Please try again or reach us on WhatsApp.' },
      { status: 500 }
    );
  }
}
