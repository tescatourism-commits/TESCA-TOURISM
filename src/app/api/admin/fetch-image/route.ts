import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { z } from 'zod';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/auth';

export const runtime = 'nodejs';

const MAX_BYTES = 12 * 1024 * 1024; // 12 MB
const FETCH_TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 2;

const fetchImageSchema = z
  .object({
    url: z.string().trim().min(1, 'Please paste an image link first.').max(500),
  })
  .strict();

function detectImageExtension(buf: Uint8Array): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'png';
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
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

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
    if (lower.startsWith('fe80:')) return true;
    if (lower.startsWith('ff')) return true;
    // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1)
    const mapped = lower.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped?.[1]) return isPrivateOrReservedIp(mapped[1]);
    return false;
  }
  return true;
}

async function validateSafeHttpsUrl(rawUrl: string): Promise<URL | null> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return null;
  }

  if (net.isIP(host)) {
    return isPrivateOrReservedIp(host) ? null : parsed;
  }

  try {
    const records = await dns.lookup(host, { all: true });
    if (!records.length) return null;
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function readLimitedBytes(res: Response, maxBytes: number): Promise<Uint8Array | null> {
  const lenHeader = res.headers.get('content-length');
  if (lenHeader) {
    const declared = Number(lenHeader);
    if (Number.isFinite(declared) && declared > maxBytes) return null;
  }

  if (!res.body) return null;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request could not be verified. Please refresh and try again.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Your session expired. Please sign in again.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Please enter a valid image link and try again.' }, { status: 400 });
  }

  const parsed = fetchImageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please enter a valid image link.' },
      { status: 400 }
    );
  }

  const rawUrl = parsed.data.url;
  if (!/^https:\/\//i.test(rawUrl)) {
    return NextResponse.json(
      { error: 'Please enter a full image link starting with https:// (or upload a photo directly).' },
      { status: 400 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    let currentUrl = rawUrl;
    let res: Response | null = null;

    for (let attempt = 0; attempt <= MAX_REDIRECTS; attempt++) {
      const safe = await validateSafeHttpsUrl(currentUrl);
      if (!safe) {
        return NextResponse.json(
          { error: 'That link cannot be fetched for security reasons. Please use a direct public https:// image link or upload the photo.' },
          { status: 400 }
        );
      }

      res = await fetch(safe.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          Accept: 'image/webp,image/png,image/jpeg,image/*;q=0.8',
          'User-Agent': 'TESCA-Tourism-MediaFetcher/1.0',
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location || attempt === MAX_REDIRECTS) {
          return NextResponse.json(
            { error: 'That image link redirected too many times. Please upload the photo directly.' },
            { status: 400 }
          );
        }
        currentUrl = new URL(location, safe).toString();
        continue;
      }
      break;
    }

    if (!res) {
      return NextResponse.json(
        { error: 'We could not load that image link. Please check the URL or upload a photo.' },
        { status: 400 }
      );
    }

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json(
        { error: 'That website blocked downloading this image. Please save it and upload directly.' },
        { status: 400 }
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: 'We could not find an image at that link. Please double-check the URL or upload a photo.' },
        { status: 400 }
      );
    }

    const bytes = await readLimitedBytes(res, MAX_BYTES);
    if (!bytes || bytes.length === 0) {
      return NextResponse.json(
        { error: 'That image is too large (max 12 MB). Please upload a smaller photo.' },
        { status: 400 }
      );
    }

    const ext = detectImageExtension(bytes);
    if (!ext) {
      return NextResponse.json(
        { error: 'That link does not point to a PNG, JPG, or WebP photo. Please copy the direct image link or upload it.' },
        { status: 400 }
      );
    }

    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    const filename = `${crypto.randomUUID()}.${ext}`;

    if (blobToken) {
      const blob = await put(`tesca/${filename}`, Buffer.from(bytes), {
        access: 'public',
        contentType: MIME_MAP[ext],
        token: blobToken,
      });
      return NextResponse.json({ url: blob.url, provider: 'vercel-blob', sizeBytes: bytes.length });
    }

    if (process.env.NODE_ENV !== 'production') {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(path.join(uploadDir, filename), Buffer.from(bytes));
      return NextResponse.json({
        url: `/uploads/${filename}`,
        provider: 'local-dev',
        sizeBytes: bytes.length,
      });
    }

    // Production fallback when managed blob storage is not configured: keep validated HTTPS URL
    return NextResponse.json({
      url: currentUrl,
      provider: 'external',
      sizeBytes: bytes.length,
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return NextResponse.json(
        { error: 'That image took too long to load. Please try again or upload the photo directly.' },
        { status: 408 }
      );
    }
    console.error('[api/admin/fetch-image] Error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      { error: 'We could not fetch that image right now. Please check the link or upload a photo directly.' },
      { status: 400 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
