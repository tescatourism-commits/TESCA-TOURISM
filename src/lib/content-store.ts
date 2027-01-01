import crypto from 'node:crypto';
import { asc, eq } from 'drizzle-orm';
import { getDb, hasDatabaseUrl } from '@/db';
import {
  destinations as destinationsTable,
  galleryImages as galleryImagesTable,
  type DestinationRow,
  type GalleryImageRow,
} from '@/db/schema';
import { DESTINATIONS, type Destination } from '@/data/destinations';
import { ensureRupeePrefix } from './admin-spellcheck';
import { getStorageMode } from './inquiries-store';

export interface ManagedDestination extends Destination {
  sortOrder: number;
}

export interface GalleryImageRecord {
  id: string;
  img: string;
  title: string;
  description: string;
  url: string;
  width: number;
  height: number;
  sortOrder: number;
}

export const DEFAULT_GALLERY_IMAGES: GalleryImageRecord[] = [
  { id: '00000000-0000-4000-8000-000000000001', img: '/images/hero-banner.jpg', width: 1600, height: 1000, title: 'Himalayan Sunrise', description: 'Himachal Pradesh, India', url: '/destinations/shimla-manali', sortOrder: 1 },
  { id: '00000000-0000-4000-8000-000000000002', img: '/images/shimla.jpg', width: 800, height: 980, title: 'Evening in Shimla', description: 'Shimla, Himachal', url: '/destinations/shimla-weekend', sortOrder: 2 },
  { id: '00000000-0000-4000-8000-000000000003', img: '/images/manali.jpg', width: 800, height: 600, title: 'Solang Snow Valley', description: 'Manali, Himachal', url: '/destinations/shimla-manali', sortOrder: 3 },
  { id: '00000000-0000-4000-8000-000000000004', img: '/images/thailand.jpg', width: 800, height: 1020, title: 'Clear Water Lagoon', description: 'Krabi & Phi Phi, Thailand', url: '/destinations/thailand', sortOrder: 4 },
  { id: '00000000-0000-4000-8000-000000000005', img: '/images/dubai.jpg', width: 800, height: 620, title: 'Dubai Marina Nights', description: 'Dubai, UAE', url: '/destinations/dubai', sortOrder: 5 },
  { id: '00000000-0000-4000-8000-000000000006', img: '/images/china.jpg', width: 1200, height: 800, title: 'The Great Wall', description: 'Beijing, China', url: '/destinations/china', sortOrder: 6 },
  { id: '00000000-0000-4000-8000-000000000007', img: '/images/singapore.jpg', width: 800, height: 960, title: 'Supertree Lights', description: 'Singapore', url: '/destinations/singapore', sortOrder: 7 },
  { id: '00000000-0000-4000-8000-000000000008', img: '/images/bali.jpg', width: 800, height: 600, title: 'Rice Field Sunrise', description: 'Ubud, Bali', url: '/destinations/bali', sortOrder: 8 },
  { id: '00000000-0000-4000-8000-000000000009', img: '/images/family-experience.jpg', width: 800, height: 640, title: 'Morning Tea in the Hills', description: 'Family Trips', url: '/contact', sortOrder: 9 },
  { id: '00000000-0000-4000-8000-000000000010', img: '/images/friends-trek.jpg', width: 800, height: 940, title: 'Pine Forest Walk', description: 'Group Trips', url: '/contact', sortOrder: 10 },
  { id: '00000000-0000-4000-8000-000000000011', img: '/images/kashmir.jpg', width: 800, height: 580, title: 'Dal Lake Morning', description: 'Kashmir Valley, India', url: '/destinations/kashmir', sortOrder: 11 },
  { id: '00000000-0000-4000-8000-000000000012', img: '/images/travel-concierge.jpg', width: 800, height: 700, title: 'Ready for Takeoff', description: 'Visa & Travel Help', url: '/services', sortOrder: 12 },
];

const DEFAULT_MANAGED_DESTINATIONS: ManagedDestination[] = DESTINATIONS.map((d, i) => ({
  ...d,
  sortOrder: i + 1,
}));

const globalCms = globalThis as typeof globalThis & {
  __tescaDevDestinations?: ManagedDestination[];
  __tescaDevGallery?: GalleryImageRecord[];
};

function getDevDestinations(): ManagedDestination[] {
  if (!globalCms.__tescaDevDestinations) {
    globalCms.__tescaDevDestinations = DEFAULT_MANAGED_DESTINATIONS.map((d) => ({
      ...d,
      idealFor: [...d.idealFor],
      highlights: [...d.highlights],
      inclusions: [...d.inclusions],
      exclusions: [...d.exclusions],
      itinerary: d.itinerary.map((day) => ({ ...day })),
    }));
  }
  return globalCms.__tescaDevDestinations;
}

function getDevGallery(): GalleryImageRecord[] {
  if (!globalCms.__tescaDevGallery) {
    globalCms.__tescaDevGallery = DEFAULT_GALLERY_IMAGES.map((g) => ({ ...g }));
  }
  return globalCms.__tescaDevGallery;
}

function rowToDestination(row: DestinationRow): ManagedDestination {
  return {
    slug: row.slug,
    name: row.name,
    regionLabel: row.regionLabel,
    country: row.country,
    category: row.category,
    featured: row.featured,
    eyebrow: row.eyebrow,
    tagline: row.tagline,
    duration: row.duration,
    priceFrom: ensureRupeePrefix(row.priceFrom),
    priceNote: row.priceNote,
    bestSeason: row.bestSeason,
    visaStatus: row.visaStatus,
    idealFor: row.idealFor,
    image: row.image,
    imageAlt: row.imageAlt,
    editorialIntro: row.editorialIntro,
    highlights: row.highlights,
    inclusions: row.inclusions,
    exclusions: row.exclusions,
    itinerary: row.itinerary,
    sortOrder: row.sortOrder,
  };
}

function rowToGallery(row: GalleryImageRow): GalleryImageRecord {
  return {
    id: row.id,
    img: row.img,
    title: row.title,
    description: row.description,
    url: row.url,
    width: row.width,
    height: row.height,
    sortOrder: row.sortOrder,
  };
}

async function ensureDestinationsSeeded() {
  const db = getDb();
  const existing = await db.select({ slug: destinationsTable.slug }).from(destinationsTable).limit(1);
  if (existing.length === 0) {
    for (const d of DEFAULT_MANAGED_DESTINATIONS) {
      await db
        .insert(destinationsTable)
        .values({
          slug: d.slug,
          name: d.name,
          regionLabel: d.regionLabel,
          country: d.country,
          category: d.category,
          featured: Boolean(d.featured),
          eyebrow: d.eyebrow,
          tagline: d.tagline,
          duration: d.duration,
          priceFrom: d.priceFrom,
          priceNote: d.priceNote,
          bestSeason: d.bestSeason,
          visaStatus: d.visaStatus,
          idealFor: d.idealFor,
          image: d.image,
          imageAlt: d.imageAlt,
          editorialIntro: d.editorialIntro,
          highlights: d.highlights,
          inclusions: d.inclusions,
          exclusions: d.exclusions,
          itinerary: d.itinerary,
          sortOrder: d.sortOrder,
        })
        .onConflictDoNothing({ target: destinationsTable.slug });
    }
  }
}

async function ensureGallerySeeded() {
  const db = getDb();
  const existing = await db.select({ id: galleryImagesTable.id }).from(galleryImagesTable).limit(1);
  if (existing.length === 0) {
    for (const g of DEFAULT_GALLERY_IMAGES) {
      await db
        .insert(galleryImagesTable)
        .values({
          id: g.id,
          img: g.img,
          title: g.title,
          description: g.description,
          url: g.url,
          width: g.width,
          height: g.height,
          sortOrder: g.sortOrder,
        })
        .onConflictDoNothing({ target: galleryImagesTable.id });
    }
  }
}

/* ─── PUBLIC READERS (never crash build when DATABASE_URL is absent) ─── */

export async function getAllDestinations(): Promise<ManagedDestination[]> {
  if (!hasDatabaseUrl()) {
    return process.env.NODE_ENV !== 'production'
      ? [...getDevDestinations()].sort((a, b) => a.sortOrder - b.sortOrder)
      : DEFAULT_MANAGED_DESTINATIONS;
  }
  try {
    await ensureDestinationsSeeded();
    const rows = await getDb()
      .select()
      .from(destinationsTable)
      .orderBy(asc(destinationsTable.sortOrder), asc(destinationsTable.name));
    return rows.map(rowToDestination);
  } catch (err) {
    console.error('[content-store] Failed to read destinations from DB, using fallback:', err instanceof Error ? err.message : 'unknown');
    return DEFAULT_MANAGED_DESTINATIONS;
  }
}

export async function getDestinationRecord(slug: string): Promise<ManagedDestination | undefined> {
  if (!hasDatabaseUrl()) {
    const list = process.env.NODE_ENV !== 'production' ? getDevDestinations() : DEFAULT_MANAGED_DESTINATIONS;
    return list.find((d) => d.slug === slug);
  }
  try {
    await ensureDestinationsSeeded();
    const rows = await getDb()
      .select()
      .from(destinationsTable)
      .where(eq(destinationsTable.slug, slug))
      .limit(1);
    return rows[0] ? rowToDestination(rows[0]) : undefined;
  } catch {
    return DEFAULT_MANAGED_DESTINATIONS.find((d) => d.slug === slug);
  }
}

export async function getAllGalleryImages(): Promise<GalleryImageRecord[]> {
  if (!hasDatabaseUrl()) {
    return process.env.NODE_ENV !== 'production'
      ? [...getDevGallery()].sort((a, b) => a.sortOrder - b.sortOrder)
      : DEFAULT_GALLERY_IMAGES;
  }
  try {
    await ensureGallerySeeded();
    const rows = await getDb()
      .select()
      .from(galleryImagesTable)
      .orderBy(asc(galleryImagesTable.sortOrder), asc(galleryImagesTable.createdAt));
    return rows.map(rowToGallery);
  } catch (err) {
    console.error('[content-store] Failed to read gallery from DB, using fallback:', err instanceof Error ? err.message : 'unknown');
    return DEFAULT_GALLERY_IMAGES;
  }
}

export async function getGalleryImageById(id: string): Promise<GalleryImageRecord | undefined> {
  if (!hasDatabaseUrl()) {
    const list = process.env.NODE_ENV !== 'production' ? getDevGallery() : DEFAULT_GALLERY_IMAGES;
    return list.find((g) => g.id === id);
  }
  try {
    await ensureGallerySeeded();
    const rows = await getDb()
      .select()
      .from(galleryImagesTable)
      .where(eq(galleryImagesTable.id, id))
      .limit(1);
    return rows[0] ? rowToGallery(rows[0]) : undefined;
  } catch {
    return DEFAULT_GALLERY_IMAGES.find((g) => g.id === id);
  }
}

/* ─── ADMIN WRITERS (fail closed in production without DATABASE_URL) ─── */

export async function upsertDestination(input: ManagedDestination): Promise<ManagedDestination> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') throw new Error('STORAGE_UNCONFIGURED');

  const normalized: ManagedDestination = {
    ...input,
    priceFrom: ensureRupeePrefix(input.priceFrom),
  };

  if (mode === 'memory') {
    const list = getDevDestinations();
    const idx = list.findIndex((d) => d.slug === normalized.slug);
    if (idx >= 0) {
      list[idx] = { ...normalized };
    } else {
      list.push({ ...normalized });
    }
    return normalized;
  }

  await ensureDestinationsSeeded();
  const db = getDb();
  const [saved] = await db
    .insert(destinationsTable)
    .values({
      slug: normalized.slug,
      name: normalized.name,
      regionLabel: normalized.regionLabel,
      country: normalized.country,
      category: normalized.category,
      featured: Boolean(normalized.featured),
      eyebrow: normalized.eyebrow,
      tagline: normalized.tagline,
      duration: normalized.duration,
      priceFrom: normalized.priceFrom,
      priceNote: normalized.priceNote,
      bestSeason: normalized.bestSeason,
      visaStatus: normalized.visaStatus,
      idealFor: normalized.idealFor,
      image: normalized.image,
      imageAlt: normalized.imageAlt,
      editorialIntro: normalized.editorialIntro,
      highlights: normalized.highlights,
      inclusions: normalized.inclusions,
      exclusions: normalized.exclusions,
      itinerary: normalized.itinerary,
      sortOrder: normalized.sortOrder,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: destinationsTable.slug,
      set: {
        name: normalized.name,
        regionLabel: normalized.regionLabel,
        country: normalized.country,
        category: normalized.category,
        featured: Boolean(normalized.featured),
        eyebrow: normalized.eyebrow,
        tagline: normalized.tagline,
        duration: normalized.duration,
        priceFrom: normalized.priceFrom,
        priceNote: normalized.priceNote,
        bestSeason: normalized.bestSeason,
        visaStatus: normalized.visaStatus,
        idealFor: normalized.idealFor,
        image: normalized.image,
        imageAlt: normalized.imageAlt,
        editorialIntro: normalized.editorialIntro,
        highlights: normalized.highlights,
        inclusions: normalized.inclusions,
        exclusions: normalized.exclusions,
        itinerary: normalized.itinerary,
        sortOrder: normalized.sortOrder,
        updatedAt: new Date(),
      },
    })
    .returning();

  return rowToDestination(saved);
}

export async function deleteDestination(slug: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') throw new Error('STORAGE_UNCONFIGURED');

  if (mode === 'memory') {
    const list = getDevDestinations();
    const idx = list.findIndex((d) => d.slug === slug);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  }

  const deleted = await getDb()
    .delete(destinationsTable)
    .where(eq(destinationsTable.slug, slug))
    .returning({ slug: destinationsTable.slug });
  return deleted.length > 0;
}

export async function createGalleryImage(
  input: Omit<GalleryImageRecord, 'id'>
): Promise<GalleryImageRecord> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') throw new Error('STORAGE_UNCONFIGURED');

  if (mode === 'memory') {
    const list = getDevGallery();
    const record: GalleryImageRecord = { ...input, id: crypto.randomUUID() };
    list.unshift(record);
    return record;
  }

  await ensureGallerySeeded();
  const [inserted] = await getDb()
    .insert(galleryImagesTable)
    .values({
      img: input.img,
      title: input.title,
      description: input.description,
      url: input.url,
      width: input.width,
      height: input.height,
      sortOrder: input.sortOrder,
    })
    .returning();

  return rowToGallery(inserted);
}

export async function updateGalleryImage(
  id: string,
  patch: Partial<Omit<GalleryImageRecord, 'id'>>
): Promise<GalleryImageRecord | null> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') throw new Error('STORAGE_UNCONFIGURED');

  if (mode === 'memory') {
    const list = getDevGallery();
    const item = list.find((g) => g.id === id);
    if (!item) return null;
    Object.assign(item, patch);
    return { ...item };
  }

  const [updated] = await getDb()
    .update(galleryImagesTable)
    .set(patch)
    .where(eq(galleryImagesTable.id, id))
    .returning();
  return updated ? rowToGallery(updated) : null;
}

export async function deleteGalleryImage(id: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') throw new Error('STORAGE_UNCONFIGURED');

  if (mode === 'memory') {
    const list = getDevGallery();
    const idx = list.findIndex((g) => g.id === id);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  }

  const deleted = await getDb()
    .delete(galleryImagesTable)
    .where(eq(galleryImagesTable.id, id))
    .returning({ id: galleryImagesTable.id });
  return deleted.length > 0;
}
