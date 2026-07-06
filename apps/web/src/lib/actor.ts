import { cookies } from 'next/headers';
import { createId, getDb, users } from '@cookbook/db';
import { jwtVerify, SignJWT } from 'jose';

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
export const ANON_COOKIE = 'cb_anon';
const ANON_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
// Only mark the cookie Secure when we actually serve over https.
const useSecure = (process.env.AUTH_URL ?? '').startsWith('https');

async function signAnonIdentity(userId: string): Promise<string> {
  return new SignJWT({ anon: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer('cookbook-web')
    .setAudience('cookbook-anon')
    .setIssuedAt()
    .setExpirationTime('365d')
    .sign(secret);
}

/** The raw anon identity token from the device cookie (or null). */
export async function readAnonToken(): Promise<string | null> {
  return (await cookies()).get(ANON_COOKIE)?.value ?? null;
}

/** The anonymous user id if a valid device cookie is present (read-only). */
export async function getAnonActorId(): Promise<string | null> {
  const token = await readAnonToken();
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, {
      issuer: 'cookbook-web',
      audience: 'cookbook-anon',
    });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

/**
 * Create a guest user row and store its signed id in a device cookie.
 * Only call from Server Actions / Route Handlers (it sets a cookie).
 */
export async function createAnonActor(): Promise<string> {
  const id = createId();
  await getDb()
    .insert(users)
    .values({ id, name: 'Guest', email: `anon-${id}@anon.cookbook.local`, isAnonymous: true });

  const token = await signAnonIdentity(id);
  (await cookies()).set(ANON_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ANON_MAX_AGE,
    secure: useSecure,
  });
  return id;
}

export async function clearAnonCookie(): Promise<void> {
  (await cookies()).delete(ANON_COOKIE);
}
