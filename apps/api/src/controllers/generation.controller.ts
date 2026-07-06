import { Body, Controller, Post, Route, Security, Tags } from 'tsoa';
import { getGenerator } from '../ai';
import type { GenerateRecipeRequest, RecipeDraftDto } from '../models/dto';

@Route('generate')
@Tags('Generation')
export class GenerationController extends Controller {
  /** Generate a recipe draft on the fly. The draft is NOT persisted — book it to save. */
  @Security('jwt')
  @Post()
  public async generate(@Body() body: GenerateRecipeRequest): Promise<RecipeDraftDto> {
    const draft = await getGenerator().generate({
      prompt: body.prompt,
      servings: body.servings,
      maxTotalTimeMin: body.maxTotalTimeMin,
      cuisine: body.cuisine,
      dietary: body.dietary,
      excludeIngredients: body.excludeIngredients,
      locale: body.locale,
    });
    return {
      ...draft,
      steps: draft.steps.map((text, i) => ({ order: i + 1, text })),
    };
  }
}
