import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';
import { createGalleryImage, getAllGalleryImages } from '@/lib/content-store';
import { getStorageMode } from '@/lib/inquiries-store';
import { galleryImageCreateSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  const items = await getAllGalleryImages();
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

  const parsed = galleryImageCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid gallery image data.', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const item = await createGalleryImage({
      img: parsed.data.img,
      title: parsed.data.title,
      description: parsed.data.description,
      url: parsed.data.url ?? '/destinations',
      width: parsed.data.width ?? 800,
      height: parsed.data.height ?? 600,
      sortOrder: parsed.data.sortOrder ?? 0,
    });
    revalidatePath('/gallery');
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        { error: 'Saving is temporarily unavailable right now. Please try again shortly.' },
        { status: 503 }
      );
    }
    console.error('[api/admin/gallery] POST error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to add gallery image.' }, { status: 500 });
  }
}
