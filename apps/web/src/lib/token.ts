import { SignJWT } from 'jose';

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

/**
 * Mint a short-lived HS256 JWT the TSOA API validates (issuer/audience must
 * match apps/api/src/auth.ts). Signed with the shared AUTH_SECRET.
 */
export async function mintApiToken(user: {
  id: string;
  email?: string | null;
  name?: string | null;
}): Promise<string> {
  return new SignJWT({ email: user.email ?? '', name: user.name ?? undefined })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuer('cookbook-web')
    .setAudience('cookbook-api')
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(secret);
}
