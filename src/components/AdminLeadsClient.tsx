'use client';

import { useRouter } from 'next/navigation';
import AdminLeadsPanel from '@/components/AdminLeadsPanel';

export default function AdminLeadsClient() {
  const router = useRouter();
  return (
    <AdminLeadsPanel
      onUnauthorized={() => router.refresh()}
    />
  );
}
