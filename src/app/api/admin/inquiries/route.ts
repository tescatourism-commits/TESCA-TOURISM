import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { getStorageMode, listInquiries } from '@/lib/inquiries-store';
import { INQUIRY_STATUSES, type InquiryStatusValue } from '@/lib/validation';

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
      return NextResponse.json({ error: 'DATABASE_URL is not configured.' }, { status: 503 });
    }
    console.error('[api/admin/inquiries] Error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to load inquiries.' }, { status: 500 });
  }
}
