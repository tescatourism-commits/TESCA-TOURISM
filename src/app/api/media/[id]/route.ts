import { NextResponse } from 'next/server';
import { getUploadedMedia } from '@/lib/media-store';
import { uuidParamSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const parsedId = uuidParamSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: 'Invalid media ID.' }, { status: 400 });
  }

  try {
    const media = await getUploadedMedia(parsedId.data);
    if (!media) {
      return new NextResponse('Not found', { status: 404 });
    }

    return new NextResponse(new Uint8Array(media.bytes), {
      status: 200,
      headers: {
        'Content-Type': media.mimeType,
        'Content-Length': String(media.bytes.byteLength),
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('[api/media/[id]] GET error:', err instanceof Error ? err.message : 'unknown');
    return new NextResponse('Unavailable', { status: 500 });
  }
}
