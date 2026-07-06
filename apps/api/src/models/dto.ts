/** Request/response models. TSOA reflects these into the OpenAPI spec. */

export type Difficulty = 'easy' | 'medium' | 'hard';
export type RecipeStatus = 'draft' | 'published';

export interface IngredientDto {
  quantity: string;
  unit: string | null;
  item: string;
}

export interface StepDto {
  order: number;
  text: string;
}

export interface UserSummaryDto {
  id: string;
  name: string | null;
  image: string | null;
}

export interface PhotoDto {
  id: string;
  url: string;
  caption: string | null;
  width: number | null;
  height: number | null;
}

export interface RecipeDto {
  id: string;
  title: string;
  description: string;
  cuisine: string | null;
  tags: string[];
  ingredients: IngredientDto[];
  steps: StepDto[];
  prepTimeMin: number | null;
  cookTimeMin: number | null;
  servings: number | null;
  difficulty: Difficulty | null;
  generatedByAi: boolean;
  status: RecipeStatus;
  author: UserSummaryDto | null;
  photos: PhotoDto[];
  bookmarkCount: number;
  commentCount: number;
  bookmarkedByMe: boolean;
  publishedAt: string | null;
  createdAt: string;
}

export interface CommentDto {
  id: string;
  body: string;
  parentId: string | null;
  author: UserSummaryDto;
  createdAt: string;
}

/** The AI draft returned by POST /generate (not yet persisted). */
export interface RecipeDraftDto {
  title: string;
  description: string;
  cuisine: string | null;
  tags: string[];
  ingredients: IngredientDto[];
  steps: StepDto[];
  prepTimeMin: number | null;
  cookTimeMin: number | null;
  servings: number | null;
  difficulty: Difficulty | null;
}

export interface GenerateRecipeRequest {
  /** Freeform description of what to cook, e.g. "a cozy autumn soup with squash". */
  prompt: string;
  servings?: number;
  maxTotalTimeMin?: number;
  cuisine?: string;
  dietary?: string[];
  excludeIngredients?: string[];
  /** BCP-47 locale (e.g. "uk"). The recipe text is written in this language. */
  locale?: string;
}

/** Body for booking (persisting) a generated recipe into the user's cookbook. */
export type BookRecipeRequest = RecipeDraftDto;

export interface CreateCommentRequest {
  body: string;
  parentId?: string;
}

export interface PaginatedRecipes {
  items: RecipeDto[];
  nextCursor: string | null;
}

/** Merge a guest (anonymous) account's data into the authenticated user. */
export interface ClaimRequest {
  /** The signed anonymous identity token from the guest's device cookie. */
  anonToken: string;
}

export interface ClaimResult {
  claimed: boolean;
}
