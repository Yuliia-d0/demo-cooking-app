import type { Request as ExRequest } from 'express';
import {
  Controller,
  FormField,
  Path,
  Post,
  Request,
  Route,
  Security,
  SuccessResponse,
  Tags,
  UploadedFile,
} from 'tsoa';
import { currentUser } from '../auth';
import type { PhotoDto } from '../models/dto';
import { addPhoto } from '../services/photos.service';

@Route('recipes')
@Tags('Photos')
export class PhotosController extends Controller {
  /** Attach a photo to a recipe you own (multipart/form-data, field name "file"). */
  @Security('jwt')
  @SuccessResponse(201, 'Created')
  @Post('{recipeId}/photos')
  public async upload(
    @Path() recipeId: string,
    @Request() req: ExRequest,
    @UploadedFile('file') file: Express.Multer.File,
    @FormField() caption?: string,
  ): Promise<PhotoDto> {
    this.setStatus(201);
    return addPhoto(
      recipeId,
      currentUser(req).id,
      { buffer: file.buffer, originalname: file.originalname, mimetype: file.mimetype },
      caption,
    );
  }
}
