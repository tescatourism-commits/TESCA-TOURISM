import crypto from 'node:crypto';
import { and, desc, eq, ilike, inArray, or } from 'drizzle-orm';
import { getDb, hasDatabaseUrl } from '@/db';
import { inquiries, type FollowupNoteEntry, type InquiryRow } from '@/db/schema';
import type { FollowupOutcome, InquiryFields, InquiryStatusValue } from './validation';

export type { FollowupNoteEntry };

export interface InquiryRecord {
  id: string;
  idempotencyKey: string | null;
  fullName: string;
  phone: string;
  email: string | null;
  destination: string;
  travelType: string;
  travelMonth: string;
  travelers: string;
  budget: string;
  notes: string | null;
  status: InquiryStatusValue;
  adminNotes: string | null;
  completionReason: string | null;
  nextFollowupDate: string | null;
  followupHistory: FollowupNoteEntry[];
  createdAt: string;
  updatedAt: string;
}

export type StorageMode = 'postgres' | 'memory' | 'unconfigured';

export function getStorageMode(): StorageMode {
  if (hasDatabaseUrl()) return 'postgres';
  if (process.env.NODE_ENV !== 'production') return 'memory';
  return 'unconfigured';
}

function rowToRecord(row: InquiryRow): InquiryRecord {
  return {
    id: row.id,
    idempotencyKey: row.idempotencyKey,
    fullName: row.fullName,
    phone: row.phone,
    email: row.email,
    destination: row.destination,
    travelType: row.travelType,
    travelMonth: row.travelMonth,
    travelers: row.travelers,
    budget: row.budget,
    notes: row.notes,
    status: row.status,
    adminNotes: row.adminNotes,
    completionReason: row.completionReason ?? null,
    nextFollowupDate: row.nextFollowupDate ?? null,
    followupHistory: Array.isArray(row.followupHistory) ? row.followupHistory : [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

// Dev-only in-memory store preserved across HMR reloads
const globalForMemory = globalThis as typeof globalThis & {
  __tescaDevInquiries?: InquiryRecord[];
};

function getMemoryStore(): InquiryRecord[] {
  if (!globalForMemory.__tescaDevInquiries) {
    globalForMemory.__tescaDevInquiries = [];
  }
  return globalForMemory.__tescaDevInquiries;
}

export async function createInquiry(
  input: InquiryFields,
  idempotencyKey?: string
): Promise<{ record: InquiryRecord; duplicate: boolean }> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') {
    throw new Error('STORAGE_UNCONFIGURED');
  }

  const key = idempotencyKey || input.idempotencyKey || null;

  if (mode === 'memory') {
    const store = getMemoryStore();
    if (key) {
      const existing = store.find((item) => item.idempotencyKey === key);
      if (existing) return { record: existing, duplicate: true };
    }
    const now = new Date().toISOString();
    const record: InquiryRecord = {
      id: crypto.randomUUID(),
      idempotencyKey: key,
      fullName: input.fullName,
      phone: input.phone,
      email: input.email ? input.email : null,
      destination: input.destination,
      travelType: input.travelType,
      travelMonth: input.travelMonth,
      travelers: input.travelers,
      budget: input.budget,
      notes: input.notes ? input.notes : null,
      status: 'new',
      adminNotes: null,
      completionReason: null,
      nextFollowupDate: null,
      followupHistory: [],
      createdAt: now,
      updatedAt: now,
    };
    store.unshift(record);
    return { record, duplicate: false };
  }

  const db = getDb();
  if (key) {
    const existing = await db
      .select()
      .from(inquiries)
      .where(eq(inquiries.idempotencyKey, key))
      .limit(1);
    if (existing[0]) {
      return { record: rowToRecord(existing[0]), duplicate: true };
    }
  }

  const [inserted] = await db
    .insert(inquiries)
    .values({
      idempotencyKey: key,
      fullName: input.fullName,
      phone: input.phone,
      email: input.email ? input.email : null,
      destination: input.destination,
      travelType: input.travelType,
      travelMonth: input.travelMonth,
      travelers: input.travelers,
      budget: input.budget,
      notes: input.notes ? input.notes : null,
      status: 'new',
    })
    .onConflictDoNothing({ target: inquiries.idempotencyKey })
    .returning();

  if (!inserted && key) {
    const retry = await db
      .select()
      .from(inquiries)
      .where(eq(inquiries.idempotencyKey, key))
      .limit(1);
    if (retry[0]) return { record: rowToRecord(retry[0]), duplicate: true };
  }

  if (!inserted) {
    throw new Error('Failed to save inquiry.');
  }

  return { record: rowToRecord(inserted), duplicate: false };
}

export interface ListInquiriesParams {
  status?: InquiryStatusValue | 'all';
  q?: string;
}

export async function listInquiries(params: ListInquiriesParams = {}): Promise<InquiryRecord[]> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') {
    throw new Error('STORAGE_UNCONFIGURED');
  }

  const statusFilter = params.status && params.status !== 'all' ? params.status : undefined;
  const search = params.q?.trim();

  if (mode === 'memory') {
    const store = getMemoryStore();
    return store.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (search) {
        const needle = search.toLowerCase();
        const hay = `${item.fullName} ${item.phone} ${item.destination} ${item.email ?? ''} ${item.notes ?? ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }

  const db = getDb();
  const conditions = [];
  if (statusFilter) {
    conditions.push(eq(inquiries.status, statusFilter));
  }
  if (search) {
    const pattern = `%${search}%`;
    conditions.push(
      or(
        ilike(inquiries.fullName, pattern),
        ilike(inquiries.phone, pattern),
        ilike(inquiries.destination, pattern),
        ilike(inquiries.email, pattern)
      )
    );
  }

  const rows = await db
    .select()
    .from(inquiries)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(inquiries.createdAt))
    .limit(200);

  return rows.map(rowToRecord);
}

export interface UpdateInquiryPatch {
  status?: InquiryStatusValue;
  adminNotes?: string | null;
  completionReason?: string | null;
  addFollowup?: {
    note: string;
    outcome: FollowupOutcome;
    nextFollowup: string;
  };
  editFollowup?: {
    id: string;
    note: string;
    outcome: FollowupOutcome;
    nextFollowup: string;
  };
  deleteFollowupId?: string;
}

function applyFollowupPatch(
  currentHistory: FollowupNoteEntry[],
  currentNextDate: string | null,
  patch: UpdateInquiryPatch
): { history: FollowupNoteEntry[]; nextFollowupDate: string | null; touched: boolean } {
  let history = [...currentHistory];
  let nextFollowupDate = currentNextDate;
  let touched = false;

  if (patch.addFollowup) {
    history.unshift({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      note: patch.addFollowup.note,
      outcome: patch.addFollowup.outcome,
      nextFollowup: patch.addFollowup.nextFollowup || null,
      author: 'Advisor',
    });
    nextFollowupDate = patch.addFollowup.nextFollowup || nextFollowupDate;
    touched = true;
  }

  if (patch.editFollowup) {
    const idx = history.findIndex((item) => item.id === patch.editFollowup!.id);
    if (idx === -1) {
      throw new Error('FOLLOWUP_NOT_FOUND');
    }
    history[idx] = {
      ...history[idx],
      note: patch.editFollowup.note,
      outcome: patch.editFollowup.outcome,
      nextFollowup: patch.editFollowup.nextFollowup || null,
      editedAt: new Date().toISOString(),
    };
    const latestWithDate = history.find((item) => item.nextFollowup);
    nextFollowupDate = latestWithDate?.nextFollowup ?? null;
    touched = true;
  }

  if (patch.deleteFollowupId) {
    history = history.filter((item) => item.id !== patch.deleteFollowupId);
    const latestWithDate = history.find((item) => item.nextFollowup);
    nextFollowupDate = latestWithDate?.nextFollowup ?? null;
    touched = true;
  }

  return { history, nextFollowupDate, touched };
}

export async function updateInquiry(
  id: string,
  patch: UpdateInquiryPatch
): Promise<InquiryRecord | null> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') {
    throw new Error('STORAGE_UNCONFIGURED');
  }

  if (mode === 'memory') {
    const store = getMemoryStore();
    const target = store.find((item) => item.id === id);
    if (!target) return null;
    if (patch.status !== undefined) {
      target.status = patch.status;
      if (patch.status !== 'booked' && patch.status !== 'archived' && patch.completionReason === undefined) {
        target.completionReason = null;
      }
    }
    if (patch.adminNotes !== undefined) target.adminNotes = patch.adminNotes;
    if (patch.completionReason !== undefined) target.completionReason = patch.completionReason;
    const fp = applyFollowupPatch(target.followupHistory ?? [], target.nextFollowupDate ?? null, patch);
    if (fp.touched) {
      target.followupHistory = fp.history;
      target.nextFollowupDate = fp.nextFollowupDate;
    }
    target.updatedAt = new Date().toISOString();
    return { ...target };
  }

  const db = getDb();
  let followupUpdate: { followupHistory?: FollowupNoteEntry[]; nextFollowupDate?: string | null } = {};

  if (patch.addFollowup || patch.editFollowup || patch.deleteFollowupId) {
    const [existing] = await db
      .select({
        followupHistory: inquiries.followupHistory,
        nextFollowupDate: inquiries.nextFollowupDate,
      })
      .from(inquiries)
      .where(eq(inquiries.id, id))
      .limit(1);

    if (!existing) return null;
    const fp = applyFollowupPatch(
      Array.isArray(existing.followupHistory) ? existing.followupHistory : [],
      existing.nextFollowupDate ?? null,
      patch
    );
    followupUpdate = {
      followupHistory: fp.history,
      nextFollowupDate: fp.nextFollowupDate,
    };
  }

  const clearReason =
    patch.status !== undefined &&
    patch.status !== 'booked' &&
    patch.status !== 'archived' &&
    patch.completionReason === undefined;

  const [updated] = await db
    .update(inquiries)
    .set({
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.adminNotes !== undefined ? { adminNotes: patch.adminNotes } : {}),
      ...(patch.completionReason !== undefined
        ? { completionReason: patch.completionReason }
        : clearReason
        ? { completionReason: null }
        : {}),
      ...followupUpdate,
      updatedAt: new Date(),
    })
    .where(eq(inquiries.id, id))
    .returning();

  return updated ? rowToRecord(updated) : null;
}

export async function deleteInquiriesBulk(ids: string[]): Promise<number> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') {
    throw new Error('STORAGE_UNCONFIGURED');
  }

  if (ids.length === 0) return 0;

  if (mode === 'memory') {
    const idSet = new Set(ids);
    const store = getMemoryStore();
    const before = store.length;
    globalForMemory.__tescaDevInquiries = store.filter((item) => !idSet.has(item.id));
    return before - globalForMemory.__tescaDevInquiries.length;
  }

  const db = getDb();
  const deleted = await db
    .delete(inquiries)
    .where(inArray(inquiries.id, ids))
    .returning({ id: inquiries.id });

  return deleted.length;
}

export async function deleteInquiry(id: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') {
    throw new Error('STORAGE_UNCONFIGURED');
  }

  if (mode === 'memory') {
    const store = getMemoryStore();
    const idx = store.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  }

  const db = getDb();
  const [deleted] = await db
    .delete(inquiries)
    .where(eq(inquiries.id, id))
    .returning({ id: inquiries.id });

  return Boolean(deleted);
}
