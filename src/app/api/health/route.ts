import { NextResponse } from 'next/server';
import { isAdminAuthConfigured } from '@/lib/auth';
import { getStorageMode } from '@/lib/inquiries-store';
import { isMailerConfigured } from '@/lib/mailer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const storageMode = getStorageMode();
  const mailerConfigured = isMailerConfigured();
  const adminConfigured = isAdminAuthConfigured();

  return NextResponse.json(
    {
      ok: storageMode !== 'unconfigured',
      storageMode,
      mailer: mailerConfigured ? 'gmail-smtp' : 'unconfigured',
      adminAuth: adminConfigured ? 'configured' : 'unconfigured',
      timestamp: new Date().toISOString(),
    },
    { status: storageMode === 'unconfigured' ? 503 : 200 }
  );
}
