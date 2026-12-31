import type { Metadata } from 'next';
import AdminDashboard from '@/components/AdminDashboard';
import { isAdminAuthConfigured, isAdminAuthenticated } from '@/lib/auth';
import { getStorageMode } from '@/lib/inquiries-store';
import { isMailerConfigured } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Console | TESCA Tourism',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const authConfigured = isAdminAuthConfigured();
  const storageMode = getStorageMode();
  const mailerConfigured = isMailerConfigured();

  return (
    <section className="min-h-screen bg-canvas-soft py-12">
      <div className="container-ed">
        <AdminDashboard
          initialAuthenticated={authenticated}
          authConfigured={authConfigured}
          storageMode={storageMode}
          mailerConfigured={mailerConfigured}
        />
      </div>
    </section>
  );
}
