import { z } from 'zod';

export const INQUIRY_STATUSES = ['new', 'contacted', 'quoted', 'booked', 'archived'] as const;
export type InquiryStatusValue = (typeof INQUIRY_STATUSES)[number];

export const TRAVEL_TYPES = [
  'Family Holiday',
  'Honeymoon',
  'Friends / Group',
  'Corporate / MICE',
] as const;

export const inquirySchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Please enter your full name (at least 2 characters).')
      .max(80, 'Name must be 80 characters or fewer.'),
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
    email: z
      .string()
      .trim()
      .email('Enter a valid email address.')
      .max(120)
      .optional()
      .or(z.literal('')),
    destination: z.string().trim().min(2, 'Please select a destination.').max(120),
    travelType: z.enum(TRAVEL_TYPES),
    travelMonth: z.string().trim().min(2, 'Please choose an approximate month.').max(60),
    travelers: z.string().trim().min(1, 'Please select number of travelers.').max(40),
    budget: z.string().trim().min(1).max(60),
    notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.').optional(),
    idempotencyKey: z.string().trim().uuid().optional(),
  })
  .strict();

export type InquiryFields = z.infer<typeof inquirySchema>;

export const adminLoginSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address.').max(120),
    password: z.string().min(1, 'Password is required.').max(200),
  })
  .strict();

export const FOLLOWUP_OUTCOMES = [
  'Connected - Interested',
  'Sent Trip Quote',
  'Sent Itinerary & Hotels',
  'Follow-up Scheduled',
  'No Answer / Busy',
  'Not Interested / Dropped',
] as const;
export type FollowupOutcome = (typeof FOLLOWUP_OUTCOMES)[number];

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export const followupNoteInputSchema = z
  .object({
    note: z
      .string()
      .trim()
      .max(1200, 'Note must be 1200 characters or fewer.')
      .refine((v) => countWords(v) >= 3, {
        message: 'Follow-up note must contain at least 3 words.',
      }),
    outcome: z.enum(FOLLOWUP_OUTCOMES),
    nextFollowup: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid follow-up date (YYYY-MM-DD).'),
  })
  .strict();

export const followupNoteEditSchema = followupNoteInputSchema.extend({
  id: z.string().trim().min(1, 'Note ID is required.').max(80),
});

export const bulkDeleteInquiriesSchema = z
  .object({
    ids: z
      .array(z.string().uuid('Invalid inquiry ID.'))
      .min(1, 'Select at least one lead to delete.')
      .max(100, 'You can delete up to 100 leads at once.'),
  })
  .strict();

export const adminUpdateInquirySchema = z
  .object({
    status: z.enum(INQUIRY_STATUSES).optional(),
    adminNotes: z.string().trim().max(1000).nullable().optional(),
    completionReason: z.string().trim().max(500).nullable().optional(),
    addFollowup: followupNoteInputSchema.optional(),
    editFollowup: followupNoteEditSchema.optional(),
    deleteFollowupId: z.string().trim().min(1).max(80).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.status !== undefined ||
      data.adminNotes !== undefined ||
      data.completionReason !== undefined ||
      data.addFollowup !== undefined ||
      data.editFollowup !== undefined ||
      data.deleteFollowupId !== undefined,
    {
      message: 'Provide at least one field to update.',
    }
  );

export const uuidParamSchema = z.string().uuid('Invalid ID.');

function isSafeImageOrPathUrl(val: string, allowRelative = true): boolean {
  const trimmed = val.trim();
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, 'Image URL is required.')
  .max(500)
  .refine((v) => isSafeImageOrPathUrl(v, true), {
    message: 'Use a relative path (/images/... or /uploads/...) or an https:// URL.',
  });

export const safeLinkUrlSchema = z
  .string()
  .trim()
  .min(1, 'Link URL is required (e.g. /destinations).')
  .max(300)
  .refine((v) => isSafeImageOrPathUrl(v, true), {
    message: 'Use a relative path (/destinations/...) or an https:// URL.',
  });

export const slugSchema = z
  .string()
  .trim()
  .min(2, 'Slug must be at least 2 characters.')
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only.');

export function slugifyPlanName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function normalizeItineraryText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export const itineraryDaySchema = z
  .object({
    day: z
      .string()
      .trim()
      .min(1, 'Day label is required (e.g. Day 01).')
      .max(30, 'Day label must be 30 characters or fewer.'),
    title: z
      .string()
      .trim()
      .min(2, 'Day title is required (at least 2 characters).')
      .max(120, 'Day title must be 120 characters or fewer.'),
    summary: z
      .string()
      .trim()
      .max(800, 'Day summary must be 800 characters or fewer.')
      .optional()
      .default(''),
    highlight: z
      .string()
      .trim()
      .max(160, 'Top spot must be 160 characters or fewer.')
      .optional()
      .default(''),
  })
  .strict()
  .superRefine((data, ctx) => {
    const titleNorm = normalizeItineraryText(data.title);
    const summaryNorm = normalizeItineraryText(data.summary);
    const highlightNorm = normalizeItineraryText(data.highlight);

    if (summaryNorm && summaryNorm === titleNorm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['summary'],
        message: 'Summary cannot be the same as the day title. Enter different details or leave it blank.',
      });
    }
    if (highlightNorm && highlightNorm === titleNorm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['highlight'],
        message: 'Top spot cannot be the same as the day title. Enter a different highlight or leave it blank.',
      });
    }
    if (highlightNorm && summaryNorm && highlightNorm === summaryNorm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['highlight'],
        message: 'Top spot cannot be the same as the day summary. Enter a different highlight or leave it blank.',
      });
    }
  });

export const destinationInputSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .max(80, 'URL slug must be 80 characters or fewer.')
      .optional()
      .default(''),
    name: z
      .string()
      .trim()
      .min(2, 'Plan name must be at least 2 characters.')
      .max(80, 'Plan name must be 80 characters or fewer.'),
    regionLabel: z
      .string()
      .trim()
      .min(2, 'Region label is required.')
      .max(80, 'Region label must be 80 characters or fewer.'),
    country: z
      .string()
      .trim()
      .min(2, 'Country is required.')
      .max(60, 'Country must be 60 characters or fewer.'),
    category: z.enum(['domestic', 'international']),
    featured: z.boolean().optional().default(false),
    eyebrow: z
      .string()
      .trim()
      .min(1, 'Badge label is required.')
      .max(80, 'Badge label must be 80 characters or fewer.')
      .default('Popular Trip'),
    tagline: z
      .string()
      .trim()
      .min(4, 'Short tagline must be at least 4 characters.')
      .max(240, 'Short tagline must be 240 characters or fewer. Please shorten it slightly.'),
    duration: z
      .string()
      .trim()
      .min(2, 'Duration is required (e.g. 5 Nights / 6 Days).')
      .max(60, 'Duration must be 60 characters or fewer.'),
    priceFrom: z
      .string()
      .trim()
      .min(1, 'Starting price is required.')
      .max(40, 'Starting price must be 40 characters or fewer.')
      .regex(/\d/, 'Include a number in the price (e.g. ₹24,999).'),
    priceNote: z
      .string()
      .trim()
      .min(2, 'Price note is required.')
      .max(160, 'Price note must be 160 characters or fewer.'),
    bestSeason: z
      .string()
      .trim()
      .min(2, 'Best season is required.')
      .max(80, 'Best season must be 80 characters or fewer.'),
    visaStatus: z
      .string()
      .trim()
      .min(2, 'Visa status is required.')
      .max(100, 'Visa status must be 100 characters or fewer.'),
    idealFor: z
      .array(
        z
          .string()
          .trim()
          .min(1, 'Each tag cannot be empty.')
          .max(40, 'Each "Good for" tag must be 40 characters or fewer.')
      )
      .max(12, 'Add up to 12 "Good for" tags.'),
    image: safeImageUrlSchema,
    imageAlt: z
      .string()
      .trim()
      .min(2, 'Photo description is required.')
      .max(200, 'Photo description must be 200 characters or fewer.'),
    editorialIntro: z
      .string()
      .trim()
      .min(10, 'Overview should be at least 10 characters.')
      .max(1200, 'Overview must be 1,200 characters or fewer.'),
    highlights: z
      .array(
        z
          .string()
          .trim()
          .min(2, 'Each highlight needs at least 2 characters.')
          .max(240, 'Each highlight must be 240 characters or fewer. Please shorten this line.')
      )
      .max(20, 'You can add up to 20 highlights.'),
    inclusions: z
      .array(
        z
          .string()
          .trim()
          .min(2, 'Each inclusion needs at least 2 characters.')
          .max(240, 'Each inclusion must be 240 characters or fewer. Please shorten this line.')
      )
      .max(20, 'You can add up to 20 inclusions.'),
    exclusions: z
      .array(
        z
          .string()
          .trim()
          .min(2, 'Each exclusion needs at least 2 characters.')
          .max(240, 'Each exclusion must be 240 characters or fewer. Please shorten this line.')
      )
      .max(20, 'You can add up to 20 exclusions.'),
    itinerary: z
      .array(itineraryDaySchema)
      .min(1, 'Add at least one day to the plan.')
      .max(25, 'A trip plan can have up to 25 days.'),
    sortOrder: z
      .number()
      .int('Display order must be a whole number.')
      .min(0, 'Display order must be 0 or higher.')
      .max(9999, 'Display order must be 9999 or lower.')
      .optional()
      .default(0),
  })
  .strict()
  .transform((data, ctx) => {
    const resolvedSlug = data.slug ? data.slug : slugifyPlanName(data.name);
    const slugCheck = slugSchema.safeParse(resolvedSlug);
    if (!slugCheck.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['slug'],
        message: slugCheck.error.issues[0]?.message ?? 'Invalid URL slug.',
      });
      return z.NEVER;
    }
    return {
      ...data,
      slug: slugCheck.data,
      priceFrom: (() => {
        const bare = data.priceFrom.replace(/^\s*(?:₹|rs\.?|inr)\s*/gi, '').replace(/₹/g, '').trim();
        return bare ? `₹${bare}` : data.priceFrom;
      })(),
    };
  });

export const galleryImageCreateSchema = z
  .object({
    img: safeImageUrlSchema,
    title: z
      .string()
      .trim()
      .min(2, 'Please enter a photo title (at least 2 characters).')
      .max(80, 'Photo title must be 80 characters or fewer.'),
    description: z
      .string()
      .trim()
      .max(120, 'Short description must be 120 characters or fewer.')
      .optional()
      .default(''),
    url: safeLinkUrlSchema.default('/destinations'),
    width: z.number().int('Width must be a whole number.').min(100, 'Width must be at least 100 px.').max(6000, 'Width must be 6000 px or less.').optional().default(800),
    height: z.number().int('Height must be a whole number.').min(100, 'Height must be at least 100 px.').max(6000, 'Height must be 6000 px or less.').optional().default(600),
    sortOrder: z.number().int('Order must be a whole number.').min(0, 'Order must be 0 or higher.').max(9999, 'Order must be 9999 or lower.').optional().default(0),
  })
  .strict();

export const galleryImageUpdateSchema = galleryImageCreateSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Provide at least one field to update.' }
);

export function formatInquirySummary(d: Omit<InquiryFields, 'idempotencyKey'>): string {
  return [
    `Hi TESCA Tourism, I'd like a custom trip quote.`,
    `Name: ${d.fullName}`,
    `Mobile: +91 ${d.phone}`,
    d.email ? `Email: ${d.email}` : '',
    `Destination: ${d.destination}`,
    `Style: ${d.travelType}`,
    `When: ${d.travelMonth} | Travelers: ${d.travelers}`,
    `Target Budget: ${d.budget}`,
    d.notes ? `Notes: ${d.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
