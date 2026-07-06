import type { Request } from 'express';
import { jwtVerify } from 'jose';
import { env } from './env';
import { Unauthorized } from './errors';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

const secret = new TextEncoder().encode(env.authSecret);

/**
 * TSOA authentication handler for `@Security('jwt')`.
 *
 * The web app mints a short-lived HS256 JWT (subject = user id) signed with the
 * shared AUTH_SECRET and forwards it as `Authorization: Bearer <token>`. We verify
 * it here and return the principal, which TSOA attaches to `request.user`.
 */
export async function expressAuthentication(
  request: Request,
  securityName: string,
  _scopes?: string[],
): Promise<AuthUser> {
  if (securityName !== 'jwt') {
    throw Unauthorized('Unsupported security scheme');
  }

  const header = request.header('authorization') ?? request.header('Authorization');
  if (!header?.startsWith('Bearer ')) {
    throw Unauthorized('Missing bearer token');
  }
  const token = header.slice('Bearer '.length).trim();

  try {
    const { payload } = await jwtVerify(token, secret, {
      issuer: 'cookbook-web',
      audience: 'cookbook-api',
    });
    if (!payload.sub) throw new Error('missing sub');
    const user: AuthUser = {
      id: payload.sub,
      email: String(payload.email ?? ''),
      name: payload.name ? String(payload.name) : undefined,
    };
    (request as Request & { user?: AuthUser }).user = user;
    return user;
  } catch {
    throw Unauthorized('Invalid or expired token');
  }
}

/** Helper to read the authenticated principal off an Express request in controllers. */
export function currentUser(request: Request): AuthUser {
  const user = (request as Request & { user?: AuthUser }).user;
  if (!user) throw Unauthorized();
  return user;
}

/**
 * Verify a long-lived anonymous *identity* token (audience "cookbook-anon"),
 * minted by the web app and stored in the guest's device cookie. Returns the
 * anonymous user id. Used by the account-claim flow.
 */
export async function verifyAnonToken(token: string): Promise<string> {
  const { payload } = await jwtVerify(token, secret, {
    issuer: 'cookbook-web',
    audience: 'cookbook-anon',
  });
  if (!payload.sub) throw Unauthorized('Invalid guest token');
  return payload.sub;
}

/**
 * Best-effort principal for public-but-personalizable endpoints (e.g. the feed).
 * Returns the user id when a valid Bearer token is present, otherwise null.
 */
export async function optionalUserId(request: Request): Promise<string | null> {
  const header = request.header('authorization') ?? request.header('Authorization');
  if (!header?.startsWith('Bearer ')) return null;
  try {
    const { payload } = await jwtVerify(header.slice(7).trim(), secret, {
      issuer: 'cookbook-web',
      audience: 'cookbook-api',
    });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
