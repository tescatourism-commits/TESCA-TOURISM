import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured.');
  }
  const sql = neon(url);
  return drizzle(sql, { schema });
}

let cachedDb: ReturnType<typeof createDb> | null = null;
let cachedUrl: string | undefined;

export function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/** Lazy Neon Postgres client — safe during Next.js build when env vars are unset. */
export function getDb() {
  const currentUrl = process.env.DATABASE_URL?.trim();
  if (!currentUrl) {
    throw new Error('DATABASE_URL is not configured.');
  }
  if (!cachedDb || cachedUrl !== currentUrl) {
    cachedUrl = currentUrl;
    cachedDb = createDb();
  }
  return cachedDb;
}
