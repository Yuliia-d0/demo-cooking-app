import { env } from '../env';
import { ClaudeGenerator } from './claude';
import { OpenAIGenerator } from './openai';
import type { RecipeGenerator } from './types';

export * from './types';

let generator: RecipeGenerator | undefined;

/** Resolve the configured generator (singleton). Chosen by AI_PROVIDER. */
export function getGenerator(): RecipeGenerator {
  if (generator) return generator;

  if (env.ai.provider === 'openai') {
    if (!env.ai.openaiApiKey) throw new Error('OPENAI_API_KEY is required when AI_PROVIDER=openai');
    generator = new OpenAIGenerator(env.ai.openaiApiKey, env.ai.openaiModel);
  } else {
    if (!env.ai.anthropicApiKey) {
      throw new Error('ANTHROPIC_API_KEY is required when AI_PROVIDER=claude');
    }
    generator = new ClaudeGenerator(env.ai.anthropicApiKey, env.ai.anthropicModel);
  }
  return generator;
}
