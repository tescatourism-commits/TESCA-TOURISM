import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';
import { getAllDestinations, upsertDestination } from '@/lib/content-store';
import { getStorageMode } from '@/lib/inquiries-store';
import { destinationInputSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  const items = await getAllDestinations();
  return NextResponse.json({ items, storageMode: getStorageMode() });
}

export async function POST(request: Request) {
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

  const parsed = destinationInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid trip plan data.', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const saved = await upsertDestination({
      ...parsed.data,
      featured: parsed.data.featured ?? false,
      sortOrder: parsed.data.sortOrder ?? 0,
    });
    revalidatePath('/');
    revalidatePath('/destinations');
    revalidatePath(`/destinations/${saved.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'Saving is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/destinations] POST error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to save trip plan.' }, { status: 500 });
  }
}
