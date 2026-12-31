'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export default function PublicChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  const [onAdminHost, setOnAdminHost] = useState(false);

  useEffect(() => {
    setOnAdminHost(window.location.hostname.toLowerCase().startsWith('admin.'));
  }, []);

  if (onAdminHost || pathname.startsWith('/admin')) {
    return null;
  }

  return <>{children}</>;
}
