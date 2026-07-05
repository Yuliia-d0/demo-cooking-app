import { comments, eq, getDb } from '@cookbook/db';
import { BadRequest, NotFound } from '../errors';
import type { CommentDto, CreateCommentRequest } from '../models/dto';
import { toCommentDto } from './mappers';

export async function listForRecipe(recipeId: string): Promise<CommentDto[]> {
  const db = getDb();
  const rows = await db.query.comments.findMany({
    where: (c, { eq: e }) => e(c.recipeId, recipeId),
    with: { author: { columns: { id: true, name: true, image: true } } },
    orderBy: (c, { asc }) => [asc(c.createdAt)],
  });
  return rows.map((r) => toCommentDto({ ...r, author: r.author }));
}

export async function create(
  recipeId: string,
  authorId: string,
  input: CreateCommentRequest,
): Promise<CommentDto> {
  const body = input.body?.trim();
  if (!body) throw BadRequest('Comment body is required');

  const db = getDb();
  const recipe = await db.query.recipes.findFirst({
    where: (r, { eq: e }) => e(r.id, recipeId),
    columns: { id: true, status: true },
  });
  if (!recipe) throw NotFound('Recipe not found');
  if (recipe.status !== 'published') throw BadRequest('Can only comment on published recipes');

  const [inserted] = await db
    .insert(comments)
    .values({ recipeId, authorId, body, parentId: input.parentId ?? null })
    .returning({ id: comments.id });

  const row = await db.query.comments.findFirst({
    where: (c, { eq: e }) => e(c.id, inserted!.id),
    with: { author: { columns: { id: true, name: true, image: true } } },
  });
  return toCommentDto({ ...row!, author: row!.author });
}
