import { NextResponse } from 'next/server';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';
import { saveUploadedMedia, type ImageExt } from '@/lib/media-store';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel serverless body limit safe)

function detectImageExtension(buf: Uint8Array): ImageExt | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'webp';
  }
  return null;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin-upload:${ip}`, 25, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many uploads. Please wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart form upload.' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Please select an image file.' }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'Image must be smaller than 4 MB.' },
      { status: 400 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = detectImageExtension(bytes);
  if (!ext) {
    return NextResponse.json(
      { error: 'Only PNG, JPG, and WebP images are supported.' },
      { status: 400 }
    );
  }

  try {
    const saved = await saveUploadedMedia(bytes, ext);
    return NextResponse.json({ url: saved.url, provider: saved.provider }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'MEDIA_STORAGE_UNCONFIGURED') {
      return NextResponse.json(
        {
          error:
            'Photo upload is temporarily unavailable. Please use the Image URL tab and tap Fetch instead.',
        },
        { status: 503 }
      );
    }
    console.error('[api/admin/upload] Error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}
