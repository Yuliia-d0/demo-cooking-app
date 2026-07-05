import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createDb } from './client';
import { requireDatabaseUrl, loadEnv } from './env';
import { createId } from './id';
import {
  bookmarks,
  comments,
  recipePhotos,
  recipes,
  users,
  type Ingredient,
  type Step,
} from './schema';
import { eq } from 'drizzle-orm';

loadEnv();
const UPLOAD_DIR = process.env.UPLOAD_DIR ?? resolve(process.cwd(), '../../uploads');

const PALETTE = ['#E8743B', '#F2C14E', '#5B8C5A', '#C7522A', '#8AA399'];

/** Write a lightweight SVG placeholder so seeded recipes render a real image. */
function writePlaceholder(relPath: string, label: string, color: string) {
  const abs = resolve(UPLOAD_DIR, relPath);
  mkdirSync(resolve(abs, '..'), { recursive: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="${color}"/>
  <rect width="800" height="600" fill="url(#g)"/>
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.35"/>
  </linearGradient></defs>
  <text x="40" y="540" font-family="Georgia, serif" font-size="44" fill="#fff">${label}</text>
</svg>`;
  writeFileSync(abs, svg, 'utf8');
}

type SeedRecipe = {
  title: string;
  description: string;
  cuisine: string;
  tags: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  prepTimeMin: number;
  cookTimeMin: number;
  servings: number;
  ingredients: Ingredient[];
  steps: string[];
};

const RECIPES: SeedRecipe[] = [
  {
    title: 'Weeknight Garlic Butter Shrimp',
    description: 'Juicy shrimp in a glossy garlic-butter sauce, ready in 15 minutes.',
    cuisine: 'Mediterranean',
    tags: ['quick', 'seafood', 'dinner'],
    difficulty: 'easy',
    prepTimeMin: 10,
    cookTimeMin: 8,
    servings: 2,
    ingredients: [
      { quantity: '1', unit: 'lb', item: 'large shrimp, peeled' },
      { quantity: '4', unit: 'tbsp', item: 'butter' },
      { quantity: '4', unit: 'cloves', item: 'garlic, minced' },
      { quantity: '1', unit: null, item: 'lemon, juiced' },
      { quantity: '2', unit: 'tbsp', item: 'parsley, chopped' },
    ],
    steps: [
      'Pat the shrimp dry and season with salt and pepper.',
      'Melt butter over medium-high heat, add garlic, cook 30 seconds.',
      'Add shrimp in a single layer; cook 2 minutes per side until pink.',
      'Off heat, stir in lemon juice and parsley. Serve immediately.',
    ],
  },
  {
    title: 'Creamy Tomato Basil Pasta',
    description: 'A comforting one-pan pasta with a silky tomato-cream sauce.',
    cuisine: 'Italian',
    tags: ['vegetarian', 'pasta', 'comfort'],
    difficulty: 'easy',
    prepTimeMin: 10,
    cookTimeMin: 20,
    servings: 4,
    ingredients: [
      { quantity: '12', unit: 'oz', item: 'penne' },
      { quantity: '1', unit: 'can', item: 'crushed tomatoes (28 oz)' },
      { quantity: '1/2', unit: 'cup', item: 'heavy cream' },
      { quantity: '3', unit: 'cloves', item: 'garlic, minced' },
      { quantity: '1', unit: 'handful', item: 'fresh basil' },
    ],
    steps: [
      'Cook penne until al dente; reserve 1 cup pasta water.',
      'Sauté garlic, add crushed tomatoes, simmer 10 minutes.',
      'Stir in cream and a splash of pasta water; season.',
      'Toss with pasta and torn basil. Finish with parmesan.',
    ],
  },
  {
    title: 'Smoky Black Bean Tacos',
    description: 'Charred, smoky black beans piled into warm tortillas with lime crema.',
    cuisine: 'Mexican',
    tags: ['vegan-option', 'tacos', 'weeknight'],
    difficulty: 'easy',
    prepTimeMin: 10,
    cookTimeMin: 12,
    servings: 3,
    ingredients: [
      { quantity: '2', unit: 'cans', item: 'black beans, drained' },
      { quantity: '1', unit: 'tsp', item: 'smoked paprika' },
      { quantity: '1', unit: 'tsp', item: 'ground cumin' },
      { quantity: '8', unit: null, item: 'corn tortillas' },
      { quantity: '1', unit: null, item: 'lime' },
    ],
    steps: [
      'Warm oil, add beans, paprika, and cumin; mash lightly.',
      'Cook until edges char slightly, about 8 minutes.',
      'Char tortillas over a flame for 20 seconds each.',
      'Fill tortillas; top with crema, cilantro, and a squeeze of lime.',
    ],
  },
];

function toSteps(texts: string[]): Step[] {
  return texts.map((text, i) => ({ order: i + 1, text }));
}

async function main() {
  const db = createDb(requireDatabaseUrl());

  const demoEmail = 'chef.demo@cookbook.local';
  console.log('Seeding demo user…');

  // Clean prior demo data for idempotency.
  const [existing] = await db.select().from(users).where(eq(users.email, demoEmail));
  if (existing) {
    // recipes/photos/comments/bookmarks cascade off users + recipes.
    await db.delete(users).where(eq(users.id, existing.id));
  }

  const demoUserId = createId();
  await db.insert(users).values({
    id: demoUserId,
    name: 'Demo Chef',
    email: demoEmail,
    image: null,
  });

  console.log('Seeding recipes, photos, comments…');
  let colorIdx = 0;
  for (const r of RECIPES) {
    const recipeId = createId();
    await db.insert(recipes).values({
      id: recipeId,
      title: r.title,
      description: r.description,
      cuisine: r.cuisine,
      tags: r.tags,
      ingredients: r.ingredients,
      steps: toSteps(r.steps),
      prepTimeMin: r.prepTimeMin,
      cookTimeMin: r.cookTimeMin,
      servings: r.servings,
      difficulty: r.difficulty,
      generatedByAi: true,
      authorId: demoUserId,
      status: 'published',
      publishedAt: new Date(),
    });

    const color = PALETTE[colorIdx % PALETTE.length]!;
    colorIdx++;
    const photoPath = `seed/${recipeId}.svg`;
    writePlaceholder(photoPath, r.title, color);
    await db.insert(recipePhotos).values({
      recipeId,
      uploaderId: demoUserId,
      path: photoPath,
      caption: r.title,
      width: 800,
      height: 600,
    });

    await db.insert(comments).values({
      recipeId,
      authorId: demoUserId,
      body: 'Made this last night — absolute keeper!',
    });
  }

  // The demo chef books their own first recipe.
  const [firstRecipe] = await db.select().from(recipes).limit(1);
  if (firstRecipe) {
    await db.insert(bookmarks).values({ userId: demoUserId, recipeId: firstRecipe.id });
  }

  console.log(`Seed complete. Uploads written to ${UPLOAD_DIR}/seed`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
