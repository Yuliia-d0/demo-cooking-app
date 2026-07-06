import type { GenerateInput } from './types';

/** Human-readable language names for the locales the app supports. */
const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  uk: 'Ukrainian',
};

export const SYSTEM_PROMPT = `You are a professional recipe developer. Given a request, invent ONE original,
practical, and delicious recipe. Constraints:
- Quantities must be realistic and self-consistent with the servings.
- Steps must be clear, ordered, and independently actionable.
- Prefer commonly available ingredients unless the request implies otherwise.
- Times are in minutes. Difficulty is one of: easy, medium, hard.
Return only the structured recipe.`;

/** Build the user prompt from the freeform request plus any structured constraints. */
export function buildUserPrompt(input: GenerateInput): string {
  const lines: string[] = [`Request: ${input.prompt}`];
  if (input.servings) lines.push(`Servings: ${input.servings}`);
  if (input.maxTotalTimeMin) lines.push(`Max total time: ${input.maxTotalTimeMin} minutes`);
  if (input.cuisine) lines.push(`Cuisine: ${input.cuisine}`);
  if (input.dietary?.length) lines.push(`Dietary requirements: ${input.dietary.join(', ')}`);
  if (input.excludeIngredients?.length) {
    lines.push(`Must NOT contain: ${input.excludeIngredients.join(', ')}`);
  }
  const lang = input.locale ? (LANGUAGE_NAMES[input.locale] ?? input.locale) : null;
  if (lang && input.locale !== 'en') {
    lines.push(
      `Write ALL recipe text (title, description, tags, ingredient items, and steps) in ${lang}.`,
    );
  }
  return lines.join('\n');
}
