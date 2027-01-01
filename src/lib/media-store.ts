import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { put } from '@vercel/blob';
import { eq, sql } from 'drizzle-orm';
import { getDb, hasDatabaseUrl } from '@/db';
import { uploadedMedia } from '@/db/schema';

export type ImageExt = 'jpg' | 'png' | 'webp';

export const IMAGE_MIME_MAP: Record<ImageExt, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

let tableReady = false;

async function ensureMediaTable() {
  if (tableReady) return;
  await getDb().execute(sql`
    CREATE TABLE IF NOT EXISTS uploaded_media (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      mime_type text NOT NULL,
      data_base64 text NOT NULL,
      size_bytes integer NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  tableReady = true;
}

export async function saveUploadedMedia(
  bytes: Uint8Array,
  ext: ImageExt
): Promise<{ url: string; provider: 'vercel-blob' | 'neon-postgres' | 'local-dev' }> {
  const mimeType = IMAGE_MIME_MAP[ext];
  const filename = `${crypto.randomUUID()}.${ext}`;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();

  // 1. Prefer Vercel Blob when configured
  if (blobToken) {
    const blob = await put(`tesca/${filename}`, Buffer.from(bytes), {
      access: 'public',
      contentType: mimeType,
      token: blobToken,
    });
    return { url: blob.url, provider: 'vercel-blob' };
  }

  // 2. Fallback to Neon Postgres (works immediately on Vercel with zero extra setup!)
  if (hasDatabaseUrl()) {
    await ensureMediaTable();
    const id = crypto.randomUUID();
    const dataBase64 = Buffer.from(bytes).toString('base64');
    await getDb().insert(uploadedMedia).values({
      id,
      mimeType,
      dataBase64,
      sizeBytes: bytes.byteLength,
    });
    return { url: `/api/media/${id}`, provider: 'neon-postgres' };
  }

  // 3. Local dev filesystem convenience when neither Blob nor DB is configured
  if (process.env.NODE_ENV !== 'production') {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), Buffer.from(bytes));
    return { url: `/uploads/${filename}`, provider: 'local-dev' };
  }

  throw new Error('MEDIA_STORAGE_UNCONFIGURED');
}

export async function getUploadedMedia(
  id: string
): Promise<{ bytes: Buffer; mimeType: string } | null> {
  if (!hasDatabaseUrl()) return null;
  await ensureMediaTable();
  const rows = await getDb()
    .select({
      mimeType: uploadedMedia.mimeType,
      dataBase64: uploadedMedia.dataBase64,
    })
    .from(uploadedMedia)
    .where(eq(uploadedMedia.id, id))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  return {
    bytes: Buffer.from(row.dataBase64, 'base64'),
    mimeType: row.mimeType,
  };
}
