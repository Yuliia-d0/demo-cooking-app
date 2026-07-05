import { env } from '../env';
import type { CommentDto, PhotoDto, RecipeDto, UserSummaryDto } from '../models/dto';

type UserRow = { id: string; name: string | null; image: string | null } | null;

export function photoUrl(path: string): string {
  return `${env.publicUrl}/uploads/${path}`;
}

export function toUserSummary(u: UserRow): UserSummaryDto | null {
  if (!u) return null;
  return { id: u.id, name: u.name, image: u.image };
}

/** Row shape produced by the relational recipe queries (recipe + relations). */
export interface RecipeRowWithRelations {
  id: string;
  title: string;
  description: string;
  cuisine: string | null;
  tags: string[];
  ingredients: { quantity: string; unit: string | null; item: string }[];
  steps: { order: number; text: string }[];
  prepTimeMin: number | null;
  cookTimeMin: number | null;
  servings: number | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  generatedByAi: boolean;
  status: 'draft' | 'published';
  publishedAt: Date | null;
  createdAt: Date;
  author?: UserRow;
  photos?: { id: string; path: string; caption: string | null; width: number | null; height: number | null }[];
}

export function toPhotoDto(p: NonNullable<RecipeRowWithRelations['photos']>[number]): PhotoDto {
  return {
    id: p.id,
    url: photoUrl(p.path),
    caption: p.caption,
    width: p.width,
    height: p.height,
  };
}

export function toRecipeDto(
  row: RecipeRowWithRelations,
  extras: { bookmarkCount: number; commentCount: number; bookmarkedByMe: boolean },
): RecipeDto {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    cuisine: row.cuisine,
    tags: row.tags,
    ingredients: row.ingredients,
    steps: row.steps,
    prepTimeMin: row.prepTimeMin,
    cookTimeMin: row.cookTimeMin,
    servings: row.servings,
    difficulty: row.difficulty,
    generatedByAi: row.generatedByAi,
    status: row.status,
    author: toUserSummary(row.author ?? null),
    photos: (row.photos ?? []).map(toPhotoDto),
    bookmarkCount: extras.bookmarkCount,
    commentCount: extras.commentCount,
    bookmarkedByMe: extras.bookmarkedByMe,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toCommentDto(row: {
  id: string;
  body: string;
  parentId: string | null;
  createdAt: Date;
  author: NonNullable<UserRow>;
}): CommentDto {
  return {
    id: row.id,
    body: row.body,
    parentId: row.parentId,
    author: { id: row.author.id, name: row.author.name, image: row.author.image },
    createdAt: row.createdAt.toISOString(),
  };
}
