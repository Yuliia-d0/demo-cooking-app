/**
 * SKLAD recipe catalog. A single shared table — no per-user ownership, no auth.
 * The 4-segment URL (/app/recipes/<category>/<product>/<method>/<recipe>) is
 * cosmetic; recipes are resolved by their unique `slug`.
 */
import { index, integer, jsonb, pgEnum, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { createId } from '../id';

export const recipeTypeEnum = pgEnum('sklad_recipe_type', [
  'standalone',
  'main',
  'side',
  'salad',
  'soup',
  'breakfast',
  'dessert',
]);

export const skladDifficultyEnum = pgEnum('sklad_difficulty', ['easy', 'medium', 'hard']);

/** From the PDF's colour dots: light (🔵), balanced (🟢), hearty (🟡). */
export const calorieTierEnum = pgEnum('sklad_calorie_tier', ['light', 'balanced', 'hearty']);

export type SkladIngredient = {
  name: string;
  quantity: string;
  unit: string | null;
};

export type SkladStep = {
  order: number;
  text: string;
};

export const skladRecipes = pgTable(
  'sklad_recipes',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    photoPath: text('photo_path'),

    categorySlug: text('category_slug').notNull(),
    mainProduct: text('main_product').notNull(),
    mainProductSlug: text('main_product_slug').notNull(),
    cookingMethod: text('cooking_method').notNull(),
    cookingMethodSlug: text('cooking_method_slug').notNull(),
    recipeType: recipeTypeEnum('recipe_type').notNull(),

    difficulty: skladDifficultyEnum('difficulty').notNull(),
    timeMinutes: integer('time_minutes').notNull(),
    servings: integer('servings').notNull().default(2),

    calories: integer('calories'),
    protein: integer('protein'),
    fat: integer('fat'),
    carbs: integer('carbs'),
    calorieTier: calorieTierEnum('calorie_tier'),

    ingredients: jsonb('ingredients').$type<SkladIngredient[]>().notNull().default([]),
    steps: jsonb('steps').$type<SkladStep[]>().notNull().default([]),
    tags: text('tags').array().notNull().default([]),

    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('sklad_recipes_category_idx').on(t.categorySlug),
    index('sklad_recipes_created_idx').on(t.createdAt),
  ],
);
