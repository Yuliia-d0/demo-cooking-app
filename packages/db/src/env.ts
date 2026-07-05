import { config } from 'dotenv';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Load environment from the repo-root .env when running db scripts locally.
 * In Docker / CI the vars are already present, so a missing file is fine.
 */
export function loadEnv(): void {
  for (const candidate of ['.env', '../../.env']) {
    const p = resolve(process.cwd(), candidate);
    if (existsSync(p)) {
      config({ path: p });
      break;
    }
  }
}

export function requireDatabaseUrl(): string {
  loadEnv();
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set (check your .env)');
  return url;
}
