import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export type Database = ReturnType<typeof createDb>;

/** Create a Drizzle client bound to a postgres connection. */
export function createDb(connectionString: string) {
  const client = postgres(connectionString, { max: 10 });
  return drizzle(client, { schema, casing: 'snake_case' });
}

let cached: Database | undefined;

/**
 * Shared singleton client, lazily created from DATABASE_URL.
 * Prefer this in long-lived services; use createDb() for scripts/tests.
 */
export function getDb(): Database {
  if (!cached) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    cached = createDb(url);
  }
  return cached;
}
