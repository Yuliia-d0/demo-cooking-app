/** Shape the AI must return. Mirrors the persistable recipe fields (no ids/status). */
export interface RecipeDraft {
  title: string;
  description: string;
  cuisine: string | null;
  tags: string[];
  ingredients: { quantity: string; unit: string | null; item: string }[];
  steps: string[];
  prepTimeMin: number | null;
  cookTimeMin: number | null;
  servings: number | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
}

/** Constraints a user can attach to a generation request. */
export interface GenerateInput {
  prompt: string;
  servings?: number;
  maxTotalTimeMin?: number;
  cuisine?: string;
  dietary?: string[]; // e.g. ["vegetarian", "gluten-free"]
  excludeIngredients?: string[];
  locale?: string; // BCP-47; the recipe text is written in this language
}

/** Provider-agnostic recipe generator. Implementations live alongside this file. */
export interface RecipeGenerator {
  readonly provider: string;
  generate(input: GenerateInput): Promise<RecipeDraft>;
}

/** JSON Schema the providers constrain their output to (structured outputs). */
export const RECIPE_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    cuisine: { type: ['string', 'null'] },
    tags: { type: 'array', items: { type: 'string' } },
    ingredients: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          quantity: { type: 'string' },
          unit: { type: ['string', 'null'] },
          item: { type: 'string' },
        },
        required: ['quantity', 'unit', 'item'],
      },
    },
    steps: { type: 'array', items: { type: 'string' } },
    prepTimeMin: { type: ['integer', 'null'] },
    cookTimeMin: { type: ['integer', 'null'] },
    servings: { type: ['integer', 'null'] },
    difficulty: { type: ['string', 'null'], enum: ['easy', 'medium', 'hard', null] },
  },
  required: [
    'title',
    'description',
    'cuisine',
    'tags',
    'ingredients',
    'steps',
    'prepTimeMin',
    'cookTimeMin',
    'servings',
    'difficulty',
  ],
} as const;
