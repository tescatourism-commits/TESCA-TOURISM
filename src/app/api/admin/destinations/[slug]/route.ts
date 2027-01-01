import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';
import { deleteDestination, upsertDestination } from '@/lib/content-store';
import { destinationInputSchema, slugSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { slug } = await context.params;
  const parsedSlug = slugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return NextResponse.json({ error: 'Invalid plan slug.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = destinationInputSchema.safeParse({
    ...(typeof body === 'object' && body !== null ? body : {}),
    slug: parsedSlug.data,
  });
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
    return NextResponse.json({ item: saved });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'Saving is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/destinations/[slug]] PUT error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to update trip plan.' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { slug } = await context.params;
  const parsedSlug = slugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return NextResponse.json({ error: 'Invalid plan slug.' }, { status: 400 });
  }

  try {
    const ok = await deleteDestination(parsedSlug.data);
    if (!ok) {
      return NextResponse.json({ error: 'Trip plan not found.' }, { status: 404 });
    }
    revalidatePath('/');
    revalidatePath('/destinations');
    revalidatePath(`/destinations/${parsedSlug.data}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'Saving is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/destinations/[slug]] DELETE error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to delete trip plan.' }, { status: 500 });
  }
}
