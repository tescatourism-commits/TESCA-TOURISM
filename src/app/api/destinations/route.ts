import { NextResponse } from 'next/server';
import { getAllDestinations } from '@/lib/content-store';
import type { SearchableDestination } from '@/lib/destination-search';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const all = await getAllDestinations();
    const items: SearchableDestination[] = all.map((d) => ({
      slug: d.slug,
      name: d.name,
      regionLabel: d.regionLabel,
      country: d.country,
      category: d.category,
      featured: d.featured,
      tagline: d.tagline,
      duration: d.duration,
      priceFrom: d.priceFrom,
      bestSeason: d.bestSeason,
      visaStatus: d.visaStatus,
      idealFor: d.idealFor,
      image: d.image,
      imageAlt: d.imageAlt,
      highlights: d.highlights,
    }));
    return NextResponse.json(
      { items },
      { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=60' } }
    );
  } catch (err) {
    console.error('[api/destinations] GET error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'Failed to load destinations.' }, { status: 500 });
  }
}
