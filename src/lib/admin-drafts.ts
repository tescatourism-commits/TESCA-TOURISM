export interface StoredDraft<T> {
  data: T;
  savedAt: string;
}

const PREFIX = 'tesca:admin:draft:';

export function draftKeyTrip(slug: string | 'new'): string {
  return `${PREFIX}trip:${slug}`;
}

export function draftKeyGallery(id: string | 'new'): string {
  return `${PREFIX}gallery:${id}`;
}

export function readDraft<T>(key: string): StoredDraft<T> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDraft<T>>;
    if (!parsed || typeof parsed !== 'object' || !('data' in parsed) || !parsed.savedAt) {
      return null;
    }
    return { data: parsed.data as T, savedAt: String(parsed.savedAt) };
  } catch {
    return null;
  }
}

export function writeDraft<T>(key: string, data: T): StoredDraft<T> | null {
  if (typeof window === 'undefined') return null;
  const payload: StoredDraft<T> = {
    data,
    savedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(key, JSON.stringify(payload));
    return payload;
  } catch {
    return null;
  }
}

export function removeDraft(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

export function hasDraft(key: string): boolean {
  return readDraft(key) !== null;
}

export function formatDraftTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}
