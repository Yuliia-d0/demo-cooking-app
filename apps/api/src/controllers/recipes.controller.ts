import type { Request as ExRequest } from 'express';
import {
  Body,
  Controller,
  Delete,
  Get,
  Path,
  Post,
  Query,
  Request,
  Route,
  Security,
  SuccessResponse,
  Tags,
} from 'tsoa';
import { currentUser, optionalUserId } from '../auth';
import type { BookRecipeRequest, PaginatedRecipes, RecipeDto } from '../models/dto';
import * as recipesService from '../services/recipes.service';

@Route('recipes')
@Tags('Recipes')
export class RecipesController extends Controller {
  /** Public feed of published recipes, newest first. Cursor-paginated. */
  @Get()
  public async feed(
    @Request() req: ExRequest,
    @Query() cursor?: string,
  ): Promise<PaginatedRecipes> {
    const userId = await optionalUserId(req);
    return recipesService.listPublished(userId, cursor);
  }

  /** A single recipe. Drafts are only visible to their author. */
  @Get('{recipeId}')
  public async get(@Path() recipeId: string, @Request() req: ExRequest): Promise<RecipeDto> {
    const userId = await optionalUserId(req);
    return recipesService.getById(recipeId, userId);
  }

  /** Book (save) a generated recipe into your cookbook as a private draft. */
  @Security('jwt')
  @SuccessResponse(201, 'Created')
  @Post()
  public async book(
    @Body() body: BookRecipeRequest,
    @Request() req: ExRequest,
  ): Promise<RecipeDto> {
    this.setStatus(201);
    return recipesService.createDraft(currentUser(req).id, body);
  }

  /** Recipes authored by the caller (drafts + published). */
  @Security('jwt')
  @Get('me/authored')
  public async mine(@Request() req: ExRequest): Promise<RecipeDto[]> {
    return recipesService.listMine(currentUser(req).id);
  }

  /** Recipes the caller has bookmarked. */
  @Security('jwt')
  @Get('me/bookmarked')
  public async bookmarked(@Request() req: ExRequest): Promise<RecipeDto[]> {
    return recipesService.listBookmarked(currentUser(req).id);
  }

  /** Publish one of your drafts (requires at least one photo). */
  @Security('jwt')
  @Post('{recipeId}/publish')
  public async publish(
    @Path() recipeId: string,
    @Request() req: ExRequest,
  ): Promise<RecipeDto> {
    return recipesService.publish(recipeId, currentUser(req).id);
  }

  /** Bookmark a recipe. */
  @Security('jwt')
  @Post('{recipeId}/bookmark')
  public async bookmark(@Path() recipeId: string, @Request() req: ExRequest): Promise<void> {
    await recipesService.setBookmark(recipeId, currentUser(req).id, true);
  }

  /** Remove a bookmark. */
  @Security('jwt')
  @Delete('{recipeId}/bookmark')
  public async unbookmark(@Path() recipeId: string, @Request() req: ExRequest): Promise<void> {
    await recipesService.setBookmark(recipeId, currentUser(req).id, false);
  }
}
