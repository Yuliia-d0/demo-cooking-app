import {
  and,
  arrayOverlaps,
  asc,
  createId,
  desc,
  eq,
  getDb,
  gte,
  ilike,
  lte,
  or,
  skladRecipes,
  sql,
  type SkladIngredient,
} from '@cookbook/db';
import { mkdir, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { env } from '../env';
import { BadRequest, NotFound } from '../errors';
import type {
  FacetsDto,
  RecipeDto,
  SortOption,
  UpsertRecipeRequest,
} from '../models/sklad.dto';
import { slugify } from '../lib/slug';

type Row = typeof skladRecipes.$inferSelect;

export interface ListParams {
  search?: string;
  category?: string;
  mainProduct?: string;
  cookingMethod?: string;
  recipeType?: string;
  maxTimeMinutes?: number;
  difficulty?: string;
  minProtein?: number;
  maxCalories?: number;
  servings?: number;
  tags?: string[];
  sort?: SortOption;
}

function mapRow(r: Row): RecipeDto {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    photoUrl: r.photoPath ? `${env.publicUrl}/uploads/${r.photoPath}` : null,
    category: r.categorySlug,
    mainProduct: r.mainProduct,
    mainProductSlug: r.mainProductSlug,
    cookingMethod: r.cookingMethod,
    cookingMethodSlug: r.cookingMethodSlug,
    recipeType: r.recipeType,
    difficulty: r.difficulty,
    timeMinutes: r.timeMinutes,
    servings: r.servings,
    calories: r.calories,
    protein: r.protein,
    fat: r.fat,
    carbs: r.carbs,
    calorieTier: r.calorieTier,
    ingredients: r.ingredients,
    steps: r.steps,
    tags: r.tags,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

const DIFFICULTY_ORDER = sql`case ${skladRecipes.difficulty} when 'easy' then 1 when 'medium' then 2 else 3 end`;

function orderFor(sort: SortOption | undefined) {
  switch (sort) {
    case 'oldest':
      return asc(skladRecipes.createdAt);
    case 'name':
      return asc(skladRecipes.name);
    case 'fastest':
      return asc(skladRecipes.timeMinutes);
    case 'lowest-calories':
      return sql`${skladRecipes.calories} asc nulls last`;
    case 'highest-protein':
      return sql`${skladRecipes.protein} desc nulls last`;
    case 'difficulty':
      return DIFFICULTY_ORDER;
    case 'newest':
    default:
      return desc(skladRecipes.createdAt);
  }
}

export async function list(params: ListParams): Promise<RecipeDto[]> {
  const db = getDb();
  const conds = [];

  if (params.search) {
    const q = `%${params.search}%`;
    conds.push(
      or(
        ilike(skladRecipes.name, q),
        ilike(skladRecipes.description, q),
        ilike(skladRecipes.mainProduct, q),
        ilike(skladRecipes.cookingMethod, q),
        ilike(skladRecipes.categorySlug, q),
        sql`exists (select 1 from unnest(${skladRecipes.tags}) tag where tag ilike ${q})`,
      ),
    );
  }
  if (params.category && params.category !== 'all')
    conds.push(eq(skladRecipes.categorySlug, params.category));
  if (params.mainProduct) conds.push(eq(skladRecipes.mainProductSlug, slugify(params.mainProduct)));
  if (params.cookingMethod)
    conds.push(eq(skladRecipes.cookingMethodSlug, slugify(params.cookingMethod)));
  if (params.recipeType)
    conds.push(eq(skladRecipes.recipeType, params.recipeType as Row['recipeType']));
  if (params.difficulty)
    conds.push(eq(skladRecipes.difficulty, params.difficulty as Row['difficulty']));
  if (typeof params.maxTimeMinutes === 'number')
    conds.push(lte(skladRecipes.timeMinutes, params.maxTimeMinutes));
  if (typeof params.minProtein === 'number')
    conds.push(gte(skladRecipes.protein, params.minProtein));
  if (typeof params.maxCalories === 'number')
    conds.push(lte(skladRecipes.calories, params.maxCalories));
  if (typeof params.servings === 'number') conds.push(eq(skladRecipes.servings, params.servings));
  if (params.tags?.length) conds.push(arrayOverlaps(skladRecipes.tags, params.tags));

  const rows = await db
    .select()
    .from(skladRecipes)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(orderFor(params.sort));
  return rows.map(mapRow);
}

export async function getBySlug(slug: string): Promise<RecipeDto> {
  const db = getDb();
  const [row] = await db.select().from(skladRecipes).where(eq(skladRecipes.slug, slug)).limit(1);
  if (!row) throw NotFound('Recipe not found');
  return mapRow(row);
}

async function uniqueSlug(base: string): Promise<string> {
  const db = getDb();
  const [existing] = await db
    .select({ id: skladRecipes.id })
    .from(skladRecipes)
    .where(eq(skladRecipes.slug, base))
    .limit(1);
  return existing ? `${base}-${createId().slice(0, 6)}` : base;
}

function toSteps(steps: string[]) {
  return steps
    .map((text, i) => ({ order: i + 1, text: text.trim() }))
    .filter((s) => s.text.length > 0);
}

function normalizeIngredients(items: SkladIngredient[]): SkladIngredient[] {
  return items
    .filter((i) => i.name?.trim())
    .map((i) => ({ name: i.name.trim(), quantity: i.quantity ?? '', unit: i.unit ?? null }));
}

export async function create(input: UpsertRecipeRequest): Promise<RecipeDto> {
  if (!input.name?.trim()) throw BadRequest('Name is required');
  const db = getDb();
  const slug = await uniqueSlug(slugify(input.name));
  const [row] = await db
    .insert(skladRecipes)
    .values({
      slug,
      name: input.name.trim(),
      description: input.description ?? '',
      categorySlug: slugify(input.category),
      mainProduct: input.mainProduct,
      mainProductSlug: slugify(input.mainProduct),
      cookingMethod: input.cookingMethod,
      cookingMethodSlug: slugify(input.cookingMethod),
      recipeType: input.recipeType,
      difficulty: input.difficulty,
      timeMinutes: input.timeMinutes,
      servings: input.servings,
      calories: input.calories ?? null,
      protein: input.protein ?? null,
      fat: input.fat ?? null,
      carbs: input.carbs ?? null,
      calorieTier: input.calorieTier ?? null,
      ingredients: normalizeIngredients(input.ingredients),
      steps: toSteps(input.steps),
      tags: input.tags ?? [],
    })
    .returning();
  return mapRow(row!);
}

export async function update(slug: string, input: UpsertRecipeRequest): Promise<RecipeDto> {
  const db = getDb();
  const [row] = await db
    .update(skladRecipes)
    .set({
      name: input.name.trim(),
      description: input.description ?? '',
      categorySlug: slugify(input.category),
      mainProduct: input.mainProduct,
      mainProductSlug: slugify(input.mainProduct),
      cookingMethod: input.cookingMethod,
      cookingMethodSlug: slugify(input.cookingMethod),
      recipeType: input.recipeType,
      difficulty: input.difficulty,
      timeMinutes: input.timeMinutes,
      servings: input.servings,
      calories: input.calories ?? null,
      protein: input.protein ?? null,
      fat: input.fat ?? null,
      carbs: input.carbs ?? null,
      calorieTier: input.calorieTier ?? null,
      ingredients: normalizeIngredients(input.ingredients),
      steps: toSteps(input.steps),
      tags: input.tags ?? [],
      updatedAt: new Date(),
    })
    .where(eq(skladRecipes.slug, slug))
    .returning();
  if (!row) throw NotFound('Recipe not found');
  return mapRow(row);
}

export async function remove(slug: string): Promise<void> {
  const db = getDb();
  const [row] = await db
    .delete(skladRecipes)
    .where(eq(skladRecipes.slug, slug))
    .returning({ id: skladRecipes.id });
  if (!row) throw NotFound('Recipe not found');
}

export async function addPhoto(
  slug: string,
  file: { buffer: Buffer; originalname: string; mimetype: string } | undefined,
): Promise<RecipeDto> {
  if (!file) throw BadRequest('No file uploaded (field name must be "file")');
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
  if (!allowed.includes(file.mimetype)) throw BadRequest(`Unsupported image type: ${file.mimetype}`);

  const ext = extname(file.originalname) || '.jpg';
  const relPath = `sklad/${slug}-${createId().slice(0, 8)}${ext}`;
  const absPath = resolve(env.uploadDir, relPath);
  await mkdir(resolve(absPath, '..'), { recursive: true });
  await writeFile(absPath, file.buffer);

  const db = getDb();
  const [row] = await db
    .update(skladRecipes)
    .set({ photoPath: relPath, updatedAt: new Date() })
    .where(eq(skladRecipes.slug, slug))
    .returning();
  if (!row) throw NotFound('Recipe not found');
  return mapRow(row);
}

export async function facets(): Promise<FacetsDto> {
  const db = getDb();
  const rows = await db
    .select({
      mainProduct: skladRecipes.mainProduct,
      cookingMethod: skladRecipes.cookingMethod,
      tags: skladRecipes.tags,
    })
    .from(skladRecipes);
  const mainProducts = new Set<string>();
  const cookingMethods = new Set<string>();
  const tags = new Set<string>();
  for (const r of rows) {
    if (r.mainProduct) mainProducts.add(r.mainProduct);
    if (r.cookingMethod) cookingMethods.add(r.cookingMethod);
    for (const t of r.tags) tags.add(t);
  }
  return {
    mainProducts: [...mainProducts].sort(),
    cookingMethods: [...cookingMethods].sort(),
    tags: [...tags].sort(),
  };
}
