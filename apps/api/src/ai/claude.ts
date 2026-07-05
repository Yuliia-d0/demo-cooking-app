import Anthropic from '@anthropic-ai/sdk';
import { buildUserPrompt, SYSTEM_PROMPT } from './prompt';
import { RECIPE_JSON_SCHEMA, type GenerateInput, type RecipeDraft, type RecipeGenerator } from './types';

/**
 * Claude-backed generator. Uses structured outputs (output_config.format) to
 * constrain the response to RECIPE_JSON_SCHEMA, so the returned text is
 * guaranteed valid JSON matching RecipeDraft.
 */
export class ClaudeGenerator implements RecipeGenerator {
  readonly provider = 'claude';
  private client: Anthropic;

  constructor(
    apiKey: string,
    private model: string,
  ) {
    this.client = new Anthropic({ apiKey });
  }

  async generate(input: GenerateInput): Promise<RecipeDraft> {
    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      // Recipe generation is structured extraction, not deep reasoning — keep it snappy.
      thinking: { type: 'disabled' },
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildUserPrompt(input) }],
      output_config: {
        format: { type: 'json_schema', schema: RECIPE_JSON_SCHEMA },
      },
    } as Anthropic.MessageCreateParamsNonStreaming);

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('');

    if (!text) throw new Error('Claude returned no text content');
    return JSON.parse(text) as RecipeDraft;
  }
}
