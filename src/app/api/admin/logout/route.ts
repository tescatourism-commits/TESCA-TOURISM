import { NextResponse } from 'next/server';
import { buildAdminCookieOptions, isSameOriginRequest } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set({ ...buildAdminCookieOptions(0), value: '' });
  return response;
}
