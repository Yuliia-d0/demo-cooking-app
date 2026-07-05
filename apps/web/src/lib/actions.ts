'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { components } from '@cookbook/api-client';
import { auth } from '@/auth';
import { serverApi } from './api';
import { mintApiToken } from './token';

type RecipeDraftDto = components['schemas']['RecipeDraftDto'];
type GenerateRecipeRequest = components['schemas']['GenerateRecipeRequest'];

const baseUrl = process.env.API_URL ?? 'http://localhost:4000';

export async function generateRecipe(input: GenerateRecipeRequest): Promise<RecipeDraftDto> {
  const api = await serverApi();
  const { data, error } = await api.POST('/generate', { body: input });
  if (error || !data) throw new Error('Failed to generate recipe');
  return data;
}

/** Persist a generated draft into the caller's cookbook, then go there. */
export async function bookRecipe(draft: RecipeDraftDto): Promise<void> {
  const api = await serverApi();
  const { error } = await api.POST('/recipes', { body: draft });
  if (error) throw new Error('Failed to save recipe');
  revalidatePath('/me/cookbook');
  redirect('/me/cookbook');
}

export async function toggleBookmark(recipeId: string, on: boolean): Promise<void> {
  const api = await serverApi();
  if (on) {
    await api.POST('/recipes/{recipeId}/bookmark', { params: { path: { recipeId } } });
  } else {
    await api.DELETE('/recipes/{recipeId}/bookmark', { params: { path: { recipeId } } });
  }
  revalidatePath(`/recipes/${recipeId}`);
  revalidatePath('/');
  revalidatePath('/me/cookbook');
}

export async function addComment(recipeId: string, formData: FormData): Promise<void> {
  const body = String(formData.get('body') ?? '').trim();
  if (!body) return;
  const api = await serverApi();
  await api.POST('/recipes/{recipeId}/comments', {
    params: { path: { recipeId } },
    body: { body },
  });
  revalidatePath(`/recipes/${recipeId}`);
}

export async function publishRecipe(recipeId: string): Promise<void> {
  const api = await serverApi();
  const { error } = await api.POST('/recipes/{recipeId}/publish', {
    params: { path: { recipeId } },
  });
  if (error) throw new Error('Publish failed — make sure the recipe has at least one photo.');
  revalidatePath(`/recipes/${recipeId}`);
  redirect(`/recipes/${recipeId}`);
}

/** Multipart upload — done with a raw fetch since it's binary form data. */
export async function uploadPhoto(recipeId: string, formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Not authenticated');
  const token = await mintApiToken(session.user);

  const res = await fetch(`${baseUrl}/recipes/${recipeId}/photos`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) throw new Error('Photo upload failed');
  revalidatePath(`/recipes/${recipeId}/publish`);
  revalidatePath(`/recipes/${recipeId}`);
}
