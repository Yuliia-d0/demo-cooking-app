import { bookmarks, comments, eq, getDb, recipePhotos, recipes, users } from '@cookbook/db';
import { verifyAnonToken } from '../auth';
import { BadRequest } from '../errors';
import type { ClaimResult } from '../models/dto';

/**
 * Reassign everything owned by a guest (anonymous) account to a real, signed-in
 * user, then delete the guest. Authorization is possession of the signed guest
 * identity token (only this system could have minted it).
 */
export async function claimAnonymous(
  realUserId: string,
  anonToken: string,
): Promise<ClaimResult> {
  let anonId: string;
  try {
    anonId = await verifyAnonToken(anonToken);
  } catch {
    throw BadRequest('Invalid guest token');
  }
  if (anonId === realUserId) return { claimed: false };

  const db = getDb();
  const anon = await db.query.users.findFirst({
    where: (u, { eq: e }) => e(u.id, anonId),
    columns: { id: true, isAnonymous: true },
  });
  if (!anon) return { claimed: false };
  if (!anon.isAnonymous) throw BadRequest('Refusing to claim a non-anonymous account');

  await db.transaction(async (tx) => {
    await tx.update(recipes).set({ authorId: realUserId }).where(eq(recipes.authorId, anonId));
    await tx
      .update(recipePhotos)
      .set({ uploaderId: realUserId })
      .where(eq(recipePhotos.uploaderId, anonId));
    await tx.update(comments).set({ authorId: realUserId }).where(eq(comments.authorId, anonId));

    // Move bookmarks, skipping any the real user already has (unique constraint).
    const anonMarks = await tx
      .select({ recipeId: bookmarks.recipeId })
      .from(bookmarks)
      .where(eq(bookmarks.userId, anonId));
    for (const m of anonMarks) {
      await tx
        .insert(bookmarks)
        .values({ userId: realUserId, recipeId: m.recipeId })
        .onConflictDoNothing();
    }
    await tx.delete(bookmarks).where(eq(bookmarks.userId, anonId));

    await tx.delete(users).where(eq(users.id, anonId));
  });

  return { claimed: true };
}
