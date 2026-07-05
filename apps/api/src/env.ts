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
  authSecret: required('AUTH_SECRET'),
  uploadDir: resolve(process.cwd(), process.env.UPLOAD_DIR ?? '../../uploads'),
  ai: {
    provider: (process.env.AI_PROVIDER ?? 'claude') as 'claude' | 'openai',
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    anthropicModel: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5',
    openaiApiKey: process.env.OPENAI_API_KEY,
    openaiModel: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
  },
  webOrigin: process.env.AUTH_URL ?? 'http://localhost:3000',
  /** Base URL the API is reachable at (used to build absolute photo URLs). */
  publicUrl: process.env.API_URL ?? `http://localhost:${process.env.API_PORT ?? 4000}`,
};
