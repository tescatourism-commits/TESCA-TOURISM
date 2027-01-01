import { NextResponse } from 'next/server';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';
import { updateInquiry, deleteInquiry } from '@/lib/inquiries-store';
import { adminUpdateInquirySchema, uuidParamSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = uuidParamSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = adminUpdateInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid update payload.' },
      { status: 400 }
    );
  }

  try {
    const updated = await updateInquiry(parsedId.data, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    if (err instanceof Error && err.message === 'FOLLOWUP_NOT_FOUND') {
      return NextResponse.json({ error: 'Follow-up note not found.' }, { status: 404 });
    }
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'This service is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/inquiries/[id]] Error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to update inquiry.' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { id } = await context.params;
  const parsedId = uuidParamSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
  }

  try {
    const ok = await deleteInquiry(parsedId.data);
    if (!ok) {
      return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'This service is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/inquiries/[id]] DELETE error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to delete inquiry.' }, { status: 500 });
  }
}
