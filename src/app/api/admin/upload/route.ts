import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';

export const runtime = 'nodejs';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

function detectImageExtension(buf: Uint8Array): 'jpg' | 'png' | 'webp' | null {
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

const MIME_MAP = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
} as const;

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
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
      { error: 'Image must be between 1 byte and 5 MB.' },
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

  const filename = `${crypto.randomUUID()}.${ext}`;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();

  try {
    if (blobToken) {
      const blob = await put(`tesca/${filename}`, Buffer.from(bytes), {
        access: 'public',
        contentType: MIME_MAP[ext],
        token: blobToken,
      });
      return NextResponse.json({ url: blob.url, provider: 'vercel-blob' }, { status: 201 });
    }

    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        {
          error:
            'Image uploads on Vercel require BLOB_READ_WRITE_TOKEN (Vercel Blob). You can also paste an https:// image URL.',
        },
        { status: 503 }
      );
    }

    // Local dev convenience: store inside public/uploads/<uuid>.<ext>
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), Buffer.from(bytes));
    return NextResponse.json(
      { url: `/uploads/${filename}`, provider: 'local-dev' },
      { status: 201 }
    );
  } catch (err) {
    console.error('[api/admin/upload] Error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}
