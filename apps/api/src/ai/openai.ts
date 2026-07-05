import OpenAI from 'openai';
import { buildUserPrompt, SYSTEM_PROMPT } from './prompt';
import { RECIPE_JSON_SCHEMA, type GenerateInput, type RecipeDraft, type RecipeGenerator } from './types';

/** OpenAI-backed generator using JSON-schema structured outputs. */
export class OpenAIGenerator implements RecipeGenerator {
  readonly provider = 'openai';
  private client: OpenAI;

  constructor(
    apiKey: string,
    private model: string,
  ) {
    this.client = new OpenAI({ apiKey });
  }

  async generate(input: GenerateInput): Promise<RecipeDraft> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(input) },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'recipe', schema: RECIPE_JSON_SCHEMA, strict: true },
      },
    });

    const text = response.choices[0]?.message.content;
    if (!text) throw new Error('OpenAI returned no content');
    return JSON.parse(text) as RecipeDraft;
  }
}
