import { config } from 'dotenv';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Load repo-root .env in local dev; in Docker the vars are already set.
for (const candidate of ['.env', '../../.env']) {
  const p = resolve(process.cwd(), candidate);
  if (existsSync(p)) {
    config({ path: p });
    break;
  }
}

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

export const env = {
  port: Number(process.env.API_PORT ?? 4000),
  databaseUrl: required('DATABASE_URL'),
  uploadDir: resolve(process.cwd(), process.env.UPLOAD_DIR ?? '../../uploads'),
  webOrigin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
  /** Base URL the API is reachable at (used to build absolute photo URLs). */
  publicUrl: process.env.API_URL ?? `http://localhost:${process.env.API_PORT ?? 4000}`,
};
