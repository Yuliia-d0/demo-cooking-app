import { mkdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { resolve } from 'node:path';
import { createId, getDb, recipePhotos } from '@cookbook/db';
import { env } from '../env';
import { BadRequest } from '../errors';
import type { PhotoDto } from '../models/dto';
import { toPhotoDto } from './mappers';
import { assertOwner } from './recipes.service';

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']);
const EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
};

export interface UploadedFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
}

export async function addPhoto(
  recipeId: string,
  userId: string,
  file: UploadedFile | undefined,
  caption?: string,
): Promise<PhotoDto> {
  if (!file) throw BadRequest('No file uploaded (field name must be "file")');
  if (!ALLOWED.has(file.mimetype)) throw BadRequest(`Unsupported image type: ${file.mimetype}`);

  await assertOwner(recipeId, userId);

  const ext = EXT[file.mimetype] ?? (extname(file.originalname) || '.bin');
  const relPath = `recipes/${recipeId}/${createId()}${ext}`;
  const absPath = resolve(env.uploadDir, relPath);
  await mkdir(resolve(absPath, '..'), { recursive: true });
  await writeFile(absPath, file.buffer);

  const db = getDb();
  const [inserted] = await db
    .insert(recipePhotos)
    .values({ recipeId, uploaderId: userId, path: relPath, caption: caption ?? null })
    .returning({
      id: recipePhotos.id,
      path: recipePhotos.path,
      caption: recipePhotos.caption,
      width: recipePhotos.width,
      height: recipePhotos.height,
    });

  return toPhotoDto(inserted!);
}
