import type { MetadataRoute } from 'next';
import { getAllDestinations } from '@/lib/content-store';
import { getSiteUrl } from '@/lib/seo';

export const revalidate = 60;

const STATIC_ROUTES: Array<{
  path: string;
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
}> = [
  { path: '', priority: 1, changeFrequency: 'weekly' },
  { path: '/destinations', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/services', priority: 0.85, changeFrequency: 'weekly' },
  { path: '/contact', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/gallery', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/privacy-policy', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'monthly' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();
  const destinations = await getAllDestinations();

  const staticEntries = STATIC_ROUTES.map((route) => ({
    url: `${base}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const destinationEntries = destinations.map((dest) => ({
    url: `${base}/destinations/${dest.slug}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  return [...staticEntries, ...destinationEntries];
}
