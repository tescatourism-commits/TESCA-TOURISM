import { NextResponse, type NextRequest } from 'next/server';

function getHostname(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-host');
  const raw = (forwarded ?? request.headers.get('host') ?? '').toLowerCase();
  return raw.split(':')[0] ?? '';
}

function isAdminHost(hostname: string): boolean {
  return (
    hostname === 'admin.tescatourism.com' ||
    hostname === 'admin.localhost' ||
    hostname.startsWith('admin.') ||
    (hostname.startsWith('admin-') && hostname.endsWith('.vercel.app'))
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = getHostname(request);
  const onAdminHost = isAdminHost(hostname);

  // Never intercept API calls, Next internals, static images, or uploads
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/uploads') ||
    pathname === '/favicon.svg' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/llms.txt'
  ) {
    return NextResponse.next();
  }

  if (onAdminHost) {
    // admin.tescatourism.com/ or admin.localhost:3000/ -> serves /admin (redirects to /admin/leads)
    if (pathname === '/' || pathname === '') {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/leads';
      return NextResponse.rewrite(url);
    }
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      return NextResponse.next();
    }
    // Support clean subdomain paths like /leads, /trips, /trips/shimla-manali, /gallery
    const cleanAdminSections = ['/leads', '/trips', '/gallery'];
    if (cleanAdminSections.some((sec) => pathname === sec || pathname.startsWith(`${sec}/`))) {
      const url = request.nextUrl.clone();
      url.pathname = `/admin${pathname}`;
      return NextResponse.rewrite(url);
    }
    // Keep admin subdomain scoped purely to the admin panel
    const url = request.nextUrl.clone();
    url.pathname = '/admin/leads';
    return NextResponse.rewrite(url);
  }

  // On public host (tescatourism.com, www, localhost), hide /admin completely
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const url = request.nextUrl.clone();
    url.pathname = '/not-found';
    return NextResponse.rewrite(url, { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
