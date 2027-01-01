import { NextResponse } from 'next/server';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';
import { deleteInquiriesBulk, getStorageMode, listInquiries } from '@/lib/inquiries-store';
import {
  INQUIRY_STATUSES,
  bulkDeleteInquiriesSchema,
  type InquiryStatusValue,
} from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const url = new URL(request.url);
  const statusRaw = url.searchParams.get('status') ?? 'all';
  const q = url.searchParams.get('q') ?? undefined;

  let status: InquiryStatusValue | 'all' = 'all';
  if (statusRaw !== 'all' && (INQUIRY_STATUSES as readonly string[]).includes(statusRaw)) {
    status = statusRaw as InquiryStatusValue;
  }

  try {
    const items = await listInquiries({ status, q });
    return NextResponse.json({ items, storageMode: getStorageMode() });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'This service is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/inquiries] Error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to load inquiries.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = bulkDeleteInquiriesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid inquiry IDs.' },
      { status: 400 }
    );
  }

  try {
    const deletedCount = await deleteInquiriesBulk(parsed.data.ids);
    return NextResponse.json({ ok: true, deletedCount });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'This service is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/inquiries] DELETE error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to delete selected leads.' }, { status: 500 });
  }
}
