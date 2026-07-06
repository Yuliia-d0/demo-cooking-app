/** SKLAD request/response models. TSOA reflects these into the OpenAPI spec. */

export type RecipeType =
  | 'standalone'
  | 'main'
  | 'side'
  | 'salad'
  | 'soup'
  | 'breakfast'
  | 'dessert';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type CalorieTier = 'light' | 'balanced' | 'hearty';
export type SortOption =
  | 'newest'
  | 'oldest'
  | 'name'
  | 'fastest'
  | 'lowest-calories'
  | 'highest-protein'
  | 'difficulty';

export interface IngredientDto {
  name: string;
  quantity: string;
  unit: string | null;
}

export interface StepDto {
  order: number;
  text: string;
}

export interface RecipeDto {
  id: string;
  slug: string;
  name: string;
  description: string;
  photoUrl: string | null;
  category: string;
  mainProduct: string;
  mainProductSlug: string;
  cookingMethod: string;
  cookingMethodSlug: string;
  recipeType: RecipeType;
  difficulty: Difficulty;
  timeMinutes: number;
  servings: number;
  calories: number | null;
  protein: number | null;
  fat: number | null;
  carbs: number | null;
  calorieTier: CalorieTier | null;
  ingredients: IngredientDto[];
  steps: StepDto[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UpsertRecipeRequest {
  name: string;
  description?: string;
  category: string;
  mainProduct: string;
  cookingMethod: string;
  recipeType: RecipeType;
  difficulty: Difficulty;
  timeMinutes: number;
  servings: number;
  calories?: number | null;
  protein?: number | null;
  fat?: number | null;
  carbs?: number | null;
  calorieTier?: CalorieTier | null;
  ingredients: IngredientDto[];
  /** Ordered step texts; stored with their sequence numbers. */
  steps: string[];
  tags?: string[];
}

export interface FacetsDto {
  mainProducts: string[];
  cookingMethods: string[];
  tags: string[];
}
