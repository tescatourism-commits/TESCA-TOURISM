import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import AdminLoginCard from '@/components/AdminLoginCard';
import AdminShell from '@/components/AdminShell';
import { isAdminAuthConfigured, isAdminAuthenticated } from '@/lib/auth';
import { getStorageMode, listInquiries } from '@/lib/inquiries-store';
import { isMailerConfigured } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Console | TESCA Tourism',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const authenticated = await isAdminAuthenticated();
  const authConfigured = isAdminAuthConfigured();
  const storageMode = getStorageMode();
  const mailerConfigured = isMailerConfigured();

  let newLeadsCount = 0;
  if (authenticated) {
    try {
      const leads = await listInquiries({ status: 'new' });
      newLeadsCount = leads.length;
    } catch {
      newLeadsCount = 0;
    }
  }

  return (
    <section className="min-h-screen bg-canvas-soft py-10 sm:py-12">
      <div className="container-ed">
        {authenticated ? (
          <AdminShell
            storageMode={storageMode}
            mailerConfigured={mailerConfigured}
            newLeadsCount={newLeadsCount}
          >
            {children}
          </AdminShell>
        ) : (
          <AdminLoginCard authConfigured={authConfigured} />
        )}
      </div>
    </section>
  );
}
