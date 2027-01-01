import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const inquiryStatusEnum = pgEnum('inquiry_status', [
  'new',
  'contacted',
  'quoted',
  'booked',
  'archived',
]);

export const destinationCategoryEnum = pgEnum('destination_category', [
  'domestic',
  'international',
]);

export interface StoredItineraryDay {
  day: string;
  title: string;
  summary: string;
  highlight: string;
}

export interface FollowupNoteEntry {
  id: string;
  timestamp: string;
  note: string;
  outcome: string;
  nextFollowup: string | null;
  author: string;
  editedAt?: string;
}

export const inquiries = pgTable(
  'inquiries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    idempotencyKey: text('idempotency_key').unique(),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    email: text('email'),
    destination: text('destination').notNull(),
    travelType: text('travel_type').notNull(),
    travelMonth: text('travel_month').notNull(),
    travelers: text('travelers').notNull(),
    budget: text('budget').notNull(),
    notes: text('notes'),
    status: inquiryStatusEnum('status').notNull().default('new'),
    adminNotes: text('admin_notes'),
    completionReason: text('completion_reason'),
    nextFollowupDate: text('next_followup_date'),
    followupHistory: jsonb('followup_history').$type<FollowupNoteEntry[]>().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('inquiries_status_idx').on(table.status),
    index('inquiries_created_at_idx').on(table.createdAt),
  ]
);

export const destinations = pgTable(
  'destinations',
  {
    slug: text('slug').primaryKey(),
    name: text('name').notNull(),
    regionLabel: text('region_label').notNull(),
    country: text('country').notNull(),
    category: destinationCategoryEnum('category').notNull(),
    featured: boolean('featured').notNull().default(false),
    eyebrow: text('eyebrow').notNull(),
    tagline: text('tagline').notNull(),
    duration: text('duration').notNull(),
    priceFrom: text('price_from').notNull(),
    priceNote: text('price_note').notNull(),
    bestSeason: text('best_season').notNull(),
    visaStatus: text('visa_status').notNull(),
    idealFor: jsonb('ideal_for').$type<string[]>().notNull(),
    image: text('image').notNull(),
    imageAlt: text('image_alt').notNull(),
    editorialIntro: text('editorial_intro').notNull(),
    highlights: jsonb('highlights').$type<string[]>().notNull(),
    inclusions: jsonb('inclusions').$type<string[]>().notNull(),
    exclusions: jsonb('exclusions').$type<string[]>().notNull(),
    itinerary: jsonb('itinerary').$type<StoredItineraryDay[]>().notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('destinations_category_idx').on(table.category),
    index('destinations_sort_idx').on(table.sortOrder),
  ]
);

export const galleryImages = pgTable(
  'gallery_images',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    img: text('img').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    url: text('url').notNull().default('/destinations'),
    width: integer('width').notNull().default(800),
    height: integer('height').notNull().default(600),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('gallery_sort_idx').on(table.sortOrder)]
);

export const uploadedMedia = pgTable('uploaded_media', {
  id: uuid('id').defaultRandom().primaryKey(),
  mimeType: text('mime_type').notNull(),
  dataBase64: text('data_base64').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type InquiryRow = typeof inquiries.$inferSelect;
export type NewInquiryRow = typeof inquiries.$inferInsert;
export type InquiryStatus = (typeof inquiryStatusEnum.enumValues)[number];
export type DestinationRow = typeof destinations.$inferSelect;
export type GalleryImageRow = typeof galleryImages.$inferSelect;
export type UploadedMediaRow = typeof uploadedMedia.$inferSelect;
