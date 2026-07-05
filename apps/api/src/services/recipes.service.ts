import {
  and,
  bookmarks,
  comments,
  count,
  desc,
  eq,
  getDb,
  inArray,
  recipes,
  type Ingredient,
  type Step,
} from '@cookbook/db';
import { BadRequest, Forbidden, NotFound } from '../errors';
import type { PaginatedRecipes, RecipeDraftDto, RecipeDto } from '../models/dto';
import { toRecipeDto, type RecipeRowWithRelations } from './mappers';

const FEED_LIMIT = 20;

const recipeWith = {
  author: { columns: { id: true, name: true, image: true } },
  photos: {
    columns: { id: true, path: true, caption: true, width: true, height: true },
  },
} as const;

/** Batch-load bookmark counts, comment counts, and the caller's bookmark flags. */
async function hydrate(
  rows: RecipeRowWithRelations[],
  currentUserId: string | null,
): Promise<RecipeDto[]> {
  if (rows.length === 0) return [];
  const db = getDb();
  const ids = rows.map((r) => r.id);

  const [bmCounts, cmCounts, mine] = await Promise.all([
    db
      .select({ recipeId: bookmarks.recipeId, n: count() })
      .from(bookmarks)
      .where(inArray(bookmarks.recipeId, ids))
      .groupBy(bookmarks.recipeId),
    db
      .select({ recipeId: comments.recipeId, n: count() })
      .from(comments)
      .where(inArray(comments.recipeId, ids))
      .groupBy(comments.recipeId),
    currentUserId
      ? db
          .select({ recipeId: bookmarks.recipeId })
          .from(bookmarks)
          .where(and(eq(bookmarks.userId, currentUserId), inArray(bookmarks.recipeId, ids)))
      : Promise.resolve([] as { recipeId: string }[]),
  ]);

  const bmMap = new Map(bmCounts.map((r) => [r.recipeId, Number(r.n)]));
  const cmMap = new Map(cmCounts.map((r) => [r.recipeId, Number(r.n)]));
  const mineSet = new Set(mine.map((r) => r.recipeId));

  return rows.map((row) =>
    toRecipeDto(row, {
      bookmarkCount: bmMap.get(row.id) ?? 0,
      commentCount: cmMap.get(row.id) ?? 0,
      bookmarkedByMe: mineSet.has(row.id),
    }),
  );
}

export async function listPublished(
  currentUserId: string | null,
  cursor?: string,
): Promise<PaginatedRecipes> {
  const db = getDb();
  const cursorDate = cursor ? new Date(cursor) : null;
  const rows = await db.query.recipes.findMany({
    where: (r, { and: a, eq: e, lt: l }) =>
      cursorDate
        ? a(e(r.status, 'published'), l(r.publishedAt, cursorDate))
        : e(r.status, 'published'),
    with: recipeWith,
    orderBy: (r, { desc: d }) => [d(r.publishedAt)],
    limit: FEED_LIMIT + 1,
  });

  const hasMore = rows.length > FEED_LIMIT;
  const page = rows.slice(0, FEED_LIMIT);
  const items = await hydrate(page as RecipeRowWithRelations[], currentUserId);
  const last = page[page.length - 1];
  return {
    items,
    nextCursor: hasMore && last?.publishedAt ? last.publishedAt.toISOString() : null,
  };
}

export async function getById(id: string, currentUserId: string | null): Promise<RecipeDto> {
  const db = getDb();
  const row = await db.query.recipes.findFirst({
    where: (r, { eq: e }) => e(r.id, id),
    with: recipeWith,
  });
  if (!row) throw NotFound('Recipe not found');
  // Drafts are private to their author.
  if (row.status === 'draft' && row.authorId !== currentUserId) {
    throw Forbidden('This recipe is a private draft');
  }
  const [dto] = await hydrate([row as RecipeRowWithRelations], currentUserId);
  return dto!;
}

/** Persist a generated draft into the caller's cookbook (the "book it" action). */
export async function createDraft(userId: string, draft: RecipeDraftDto): Promise<RecipeDto> {
  const db = getDb();
  const ingredients: Ingredient[] = draft.ingredients;
  const steps: Step[] = draft.steps;
  const [inserted] = await db
    .insert(recipes)
    .values({
      title: draft.title,
      description: draft.description,
      cuisine: draft.cuisine,
      tags: draft.tags,
      ingredients,
      steps,
      prepTimeMin: draft.prepTimeMin,
      cookTimeMin: draft.cookTimeMin,
      servings: draft.servings,
      difficulty: draft.difficulty,
      generatedByAi: true,
      authorId: userId,
      status: 'draft',
    })
    .returning({ id: recipes.id });
  return getById(inserted!.id, userId);
}

export async function listMine(userId: string): Promise<RecipeDto[]> {
  const db = getDb();
  const rows = await db.query.recipes.findMany({
    where: (r, { eq: e }) => e(r.authorId, userId),
    with: recipeWith,
    orderBy: (r, { desc: d }) => [d(r.createdAt)],
  });
  return hydrate(rows as RecipeRowWithRelations[], userId);
}

export async function listBookmarked(userId: string): Promise<RecipeDto[]> {
  const db = getDb();
  const marks = await db
    .select({ recipeId: bookmarks.recipeId })
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId))
    .orderBy(desc(bookmarks.createdAt));
  const ids = marks.map((m) => m.recipeId);
  if (ids.length === 0) return [];
  const rows = await db.query.recipes.findMany({
    where: (r, { inArray: ia }) => ia(r.id, ids),
    with: recipeWith,
  });
  return hydrate(rows as RecipeRowWithRelations[], userId);
}

export async function publish(id: string, userId: string): Promise<RecipeDto> {
  const db = getDb();
  const row = await db.query.recipes.findFirst({
    where: (r, { eq: e }) => e(r.id, id),
    with: { photos: { columns: { id: true } } },
  });
  if (!row) throw NotFound('Recipe not found');
  if (row.authorId !== userId) throw Forbidden('You can only publish your own recipes');
  if ((row.photos?.length ?? 0) === 0) {
    throw BadRequest('Add at least one photo before publishing');
  }
  await db
    .update(recipes)
    .set({ status: 'published', publishedAt: new Date(), updatedAt: new Date() })
    .where(eq(recipes.id, id));
  return getById(id, userId);
}

export async function setBookmark(
  recipeId: string,
  userId: string,
  on: boolean,
): Promise<void> {
  const db = getDb();
  const recipe = await db.query.recipes.findFirst({
    where: (r, { eq: e }) => e(r.id, recipeId),
    columns: { id: true },
  });
  if (!recipe) throw NotFound('Recipe not found');

  if (on) {
    await db.insert(bookmarks).values({ userId, recipeId }).onConflictDoNothing();
  } else {
    await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, userId), eq(bookmarks.recipeId, recipeId)));
  }
}

/** Guard used by the photos service: only the author may attach photos. */
export async function assertOwner(recipeId: string, userId: string): Promise<void> {
  const db = getDb();
  const row = await db.query.recipes.findFirst({
    where: (r, { eq: e }) => e(r.id, recipeId),
    columns: { id: true, authorId: true },
  });
  if (!row) throw NotFound('Recipe not found');
  if (row.authorId !== userId) throw Forbidden('You can only modify your own recipes');
}
