import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';
import { deleteGalleryImage, updateGalleryImage } from '@/lib/content-store';
import { galleryImageUpdateSchema, uuidParamSchema } from '@/lib/validation';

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
    return NextResponse.json({ error: 'Invalid image ID.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = galleryImageUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid update payload.', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const updated = await updateGalleryImage(parsedId.data, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'Image not found.' }, { status: 404 });
    }
    revalidatePath('/gallery');
    return NextResponse.json({ item: updated });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'Saving is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/gallery/[id]] PATCH error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to update image.' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid image ID.' }, { status: 400 });
  }

  try {
    const ok = await deleteGalleryImage(parsedId.data);
    if (!ok) {
      return NextResponse.json({ error: 'Image not found.' }, { status: 404 });
    }
    revalidatePath('/gallery');
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'Saving is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/gallery/[id]] DELETE error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to delete image.' }, { status: 500 });
  }
}
