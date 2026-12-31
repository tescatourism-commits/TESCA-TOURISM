'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export default function PublicChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  const [onAdminHost, setOnAdminHost] = useState(false);

  useEffect(() => {
    const h = window.location.hostname.toLowerCase();
    setOnAdminHost(
      h.startsWith('admin.') || (h.startsWith('admin-') && h.endsWith('.vercel.app'))
    );
  }, []);

  if (onAdminHost || pathname.startsWith('/admin')) {
    return null;
  }

  return <>{children}</>;
}
