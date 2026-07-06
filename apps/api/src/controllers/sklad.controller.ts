import type { Request as ExRequest } from 'express';
import {
  Body,
  Controller,
  Delete,
  Get,
  Path,
  Post,
  Put,
  Query,
  Request,
  Route,
  SuccessResponse,
  Tags,
  UploadedFile,
} from 'tsoa';
import type {
  Difficulty,
  FacetsDto,
  RecipeDto,
  RecipeType,
  SortOption,
  UpsertRecipeRequest,
} from '../models/sklad.dto';
import * as sklad from '../services/sklad.service';

@Route('sklad/recipes')
@Tags('SKLAD Recipes')
export class SkladController extends Controller {
  /** List recipes with search, filters, and sorting. */
  @Get()
  public async list(
    @Query() search?: string,
    @Query() category?: string,
    @Query() mainProduct?: string,
    @Query() cookingMethod?: string,
    @Query() recipeType?: RecipeType,
    @Query() maxTimeMinutes?: number,
    @Query() difficulty?: Difficulty,
    @Query() minProtein?: number,
    @Query() maxCalories?: number,
    @Query() servings?: number,
    @Query() tags?: string[],
    @Query() sort?: SortOption,
  ): Promise<RecipeDto[]> {
    return sklad.list({
      search,
      category,
      mainProduct,
      cookingMethod,
      recipeType,
      maxTimeMinutes,
      difficulty,
      minProtein,
      maxCalories,
      servings,
      tags,
      sort,
    });
  }

  /** Distinct main products, cooking methods, and tags for filter options. */
  @Get('facets')
  public async facets(): Promise<FacetsDto> {
    return sklad.facets();
  }

  @Get('{slug}')
  public async get(@Path() slug: string): Promise<RecipeDto> {
    return sklad.getBySlug(slug);
  }

  @SuccessResponse(201, 'Created')
  @Post()
  public async create(@Body() body: UpsertRecipeRequest): Promise<RecipeDto> {
    this.setStatus(201);
    return sklad.create(body);
  }

  @Put('{slug}')
  public async update(
    @Path() slug: string,
    @Body() body: UpsertRecipeRequest,
  ): Promise<RecipeDto> {
    return sklad.update(slug, body);
  }

  @SuccessResponse(204, 'Deleted')
  @Delete('{slug}')
  public async remove(@Path() slug: string): Promise<void> {
    await sklad.remove(slug);
    this.setStatus(204);
  }

  /** Attach a photo (multipart/form-data, field name "file"). */
  @Post('{slug}/photo')
  public async uploadPhoto(
    @Path() slug: string,
    @UploadedFile('file') file: Express.Multer.File,
    @Request() _req: ExRequest,
  ): Promise<RecipeDto> {
    return sklad.addPhoto(slug, {
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
    });
  }
}
