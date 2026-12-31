import type { MetadataRoute } from 'next';
import { getAllDestinations } from '@/lib/content-store';
import { SITE } from '@/data/site';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || SITE.domain;
  const now = new Date();
  const destinations = await getAllDestinations();

  const staticRoutes = [
    '',
    '/destinations',
    '/services',
    '/gallery',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.8,
  }));

  const destinationRoutes = destinations.map((dest) => ({
    url: `${base}/destinations/${dest.slug}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...destinationRoutes];
}
