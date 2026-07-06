import { createCookbookClient, type CookbookClient } from '@cookbook/api-client';
import { auth } from '@/auth';
import { createAnonActor, getAnonActorId } from './actor';
import { mintApiToken } from './token';

const baseUrl = process.env.API_URL ?? 'http://localhost:4000';

/**
 * Read-only API client authenticated as the effective actor: the signed-in
 * user if there's a session, otherwise the guest identity from the device
 * cookie (if any). Never creates a guest — safe to use in Server Components.
 */
export async function serverApi(): Promise<CookbookClient> {
  const session = await auth();
  if (session?.user?.id) {
    const token = await mintApiToken(session.user);
    return createCookbookClient({ baseUrl, token });
  }
  const anonId = await getAnonActorId();
  const token = anonId ? await mintApiToken({ id: anonId }) : undefined;
  return createCookbookClient({ baseUrl, token });
}

/**
 * API client for write actions. Guarantees an actor: uses the session, else the
 * existing guest cookie, else creates a new guest (sets the device cookie).
 * Only use in Server Actions / Route Handlers.
 */
export async function serverApiAsActor(): Promise<CookbookClient> {
  const token = await ensureActorToken();
  return createCookbookClient({ baseUrl, token });
}

/** Mint an API token for the effective actor, creating a guest if necessary. */
export async function ensureActorToken(): Promise<string> {
  const session = await auth();
  if (session?.user?.id) return mintApiToken(session.user);
  const anonId = (await getAnonActorId()) ?? (await createAnonActor());
  return mintApiToken({ id: anonId });
}

/** The current effective user id (session or guest), or null. Read-only. */
export async function currentUserId(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.id) return session.user.id;
  return getAnonActorId();
}
