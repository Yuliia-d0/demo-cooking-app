import { createCookbookClient, type CookbookClient } from '@cookbook/api-client';
import { auth } from '@/auth';
import { mintApiToken } from './token';

const baseUrl = process.env.API_URL ?? 'http://localhost:4000';

/**
 * Server-side API client. If there's a session, it authenticates the request
 * with a freshly-minted short-lived JWT. Use this in Server Components and
 * Server Actions only — it must never run in the browser (it mints tokens).
 */
export async function serverApi(): Promise<CookbookClient> {
  const session = await auth();
  const token = session?.user?.id ? await mintApiToken(session.user) : undefined;
  return createCookbookClient({ baseUrl, token });
}

/** Convenience: the current session's user id (or null). */
export async function currentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}
