import type { Request as ExRequest } from 'express';
import {
  Body,
  Controller,
  Get,
  Path,
  Post,
  Request,
  Route,
  Security,
  SuccessResponse,
  Tags,
} from 'tsoa';
import { currentUser } from '../auth';
import type { CommentDto, CreateCommentRequest } from '../models/dto';
import * as commentsService from '../services/comments.service';

@Route('recipes')
@Tags('Comments')
export class CommentsController extends Controller {
  /** Comments on a recipe, oldest first. */
  @Get('{recipeId}/comments')
  public async list(@Path() recipeId: string): Promise<CommentDto[]> {
    return commentsService.listForRecipe(recipeId);
  }

  /** Post a comment on a published recipe. */
  @Security('jwt')
  @SuccessResponse(201, 'Created')
  @Post('{recipeId}/comments')
  public async create(
    @Path() recipeId: string,
    @Body() body: CreateCommentRequest,
    @Request() req: ExRequest,
  ): Promise<CommentDto> {
    this.setStatus(201);
    return commentsService.create(recipeId, currentUser(req).id, body);
  }
}
