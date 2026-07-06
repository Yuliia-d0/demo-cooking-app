import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PhotoUploader } from '@/components/photo-uploader';
import { PublishButton } from '@/components/publish-button';
import { currentUserId, serverApi } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function PublishPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [t, api, userId] = await Promise.all([
    getTranslations('publish'),
    serverApi(),
    currentUserId(),
  ]);
  if (!userId) redirect('/');

  const { data: recipe, error } = await api.GET('/recipes/{recipeId}', {
    params: { path: { recipeId: id } },
  });
  if (error || !recipe) notFound();
  if (recipe.author?.id !== userId) redirect(`/recipes/${id}`);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">
          {t('title', { title: recipe.title })}
        </h1>
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      {recipe.photos.length > 0 ? (
        <div className="grid grid-cols-3 gap-3">
          {recipe.photos.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={p.id}
              src={p.url}
              alt={p.caption ?? recipe.title}
              className="aspect-square w-full rounded-lg object-cover"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          {t('noPhotos')}
        </div>
      )}

      <div className="flex items-center justify-between">
        <PhotoUploader recipeId={recipe.id} />
        <PublishButton recipeId={recipe.id} disabled={recipe.photos.length === 0} />
      </div>
    </div>
  );
}
