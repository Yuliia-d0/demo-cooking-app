/**
 * Domain schema: recipes and the social layer (bookmarks, photos, comments).
 *
 * Recipe lifecycle:
 *   AI-generated (ephemeral, not persisted)
 *     -> booked   : saved as a private draft owned by a user (status = 'draft')
 *     -> published: public, has >= 1 photo, commentable (status = 'published')
 */
import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';
import { createId } from '../id';
import { users } from './auth';

export const recipeStatusEnum = pgEnum('recipe_status', ['draft', 'published']);
export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard']);

/** A single ingredient line. Stored as jsonb so the AI can return structured data. */
export type Ingredient = {
  quantity: string; // e.g. "2", "1/2", "to taste"
  unit: string | null; // e.g. "cup", "tbsp", null
  item: string; // e.g. "all-purpose flour"
};

/** A single ordered preparation step. */
export type Step = {
  order: number;
  text: string;
};

export const recipes = pgTable(
  'recipes',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    cuisine: text('cuisine'),
    tags: text('tags').array().notNull().default([]),
    ingredients: jsonb('ingredients').$type<Ingredient[]>().notNull().default([]),
    steps: jsonb('steps').$type<Step[]>().notNull().default([]),
    prepTimeMin: integer('prep_time_min'),
    cookTimeMin: integer('cook_time_min'),
    servings: integer('servings'),
    difficulty: difficultyEnum('difficulty'),
    generatedByAi: boolean('generated_by_ai').notNull().default(true),
    /** null while it is a pure AI draft; set once a user books it. */
    authorId: text('author_id').references(() => users.id, { onDelete: 'set null' }),
    status: recipeStatusEnum('status').notNull().default('draft'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('recipes_author_idx').on(t.authorId),
    index('recipes_status_published_idx').on(t.status, t.publishedAt),
  ],
);

/** "Booking" a recipe = saving it to your personal cookbook. */
export const bookmarks = pgTable(
  'bookmarks',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    recipeId: text('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('bookmarks_user_recipe_uq').on(t.userId, t.recipeId),
    index('bookmarks_recipe_idx').on(t.recipeId),
  ],
);

export const recipePhotos = pgTable(
  'recipe_photos',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    recipeId: text('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),
    uploaderId: text('uploader_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Relative path under UPLOAD_DIR, served by the API as /uploads/<path>. */
    path: text('path').notNull(),
    caption: text('caption'),
    width: integer('width'),
    height: integer('height'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('recipe_photos_recipe_idx').on(t.recipeId)],
);

export const comments = pgTable(
  'comments',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    recipeId: text('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),
    authorId: text('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    /** self-reference for threaded replies. */
    parentId: text('parent_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('comments_recipe_idx').on(t.recipeId)],
);

// ---- Relations (for drizzle relational queries) ----

export const recipesRelations = relations(recipes, ({ one, many }) => ({
  author: one(users, { fields: [recipes.authorId], references: [users.id] }),
  photos: many(recipePhotos),
  comments: many(comments),
  bookmarks: many(bookmarks),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, { fields: [bookmarks.userId], references: [users.id] }),
  recipe: one(recipes, { fields: [bookmarks.recipeId], references: [recipes.id] }),
}));

export const recipePhotosRelations = relations(recipePhotos, ({ one }) => ({
  recipe: one(recipes, { fields: [recipePhotos.recipeId], references: [recipes.id] }),
  uploader: one(users, { fields: [recipePhotos.uploaderId], references: [users.id] }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  recipe: one(recipes, { fields: [comments.recipeId], references: [recipes.id] }),
  author: one(users, { fields: [comments.authorId], references: [users.id] }),
  parent: one(comments, { fields: [comments.parentId], references: [comments.id] }),
}));
