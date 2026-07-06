import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock, PencilRuler, Users } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Badge, Button, Card, CardContent } from '@cookbook/ui';
import { BookButton } from '@/components/book-button';
import { CommentForm } from '@/components/comment-form';
import { CommentThread } from '@/components/comment-thread';
import { DifficultyBadge } from '@/components/difficulty-badge';
import { currentUserId, serverApi } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [t, api] = await Promise.all([getTranslations('recipe'), serverApi()]);

  const [{ data: recipe, error }, { data: comments }, userId] = await Promise.all([
    api.GET('/recipes/{recipeId}', { params: { path: { recipeId: id } } }),
    api.GET('/recipes/{recipeId}/comments', { params: { path: { recipeId: id } } }),
    currentUserId(),
  ]);

  if (error || !recipe) notFound();

  const isOwner = userId && recipe.author?.id === userId;
  const isDraft = recipe.status === 'draft';

  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {isDraft ? <Badge variant="outline">{t('draft')}</Badge> : null}
          {recipe.cuisine ? <Badge variant="accent">{recipe.cuisine}</Badge> : null}
          <DifficultyBadge difficulty={recipe.difficulty} />
          {recipe.tags.map((t) => (
            <Badge key={t} variant="secondary">
              {t}
            </Badge>
          ))}
        </div>
        <h1 className="font-display text-3xl font-semibold">{recipe.title}</h1>
        <p className="text-muted-foreground">{recipe.description}</p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {recipe.servings ? (
            <span className="flex items-center gap-1">
              <Users className="size-4" /> {t('servings', { count: recipe.servings })}
            </span>
          ) : null}
          {recipe.prepTimeMin ? (
            <span className="flex items-center gap-1">
              <PencilRuler className="size-4" /> {t('prep', { count: recipe.prepTimeMin })}
            </span>
          ) : null}
          {recipe.cookTimeMin ? (
            <span className="flex items-center gap-1">
              <Clock className="size-4" /> {t('cook', { count: recipe.cookTimeMin })}
            </span>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            <BookButton
              recipeId={recipe.id}
              bookmarked={recipe.bookmarkedByMe}
              count={recipe.bookmarkCount}
            />
            {isOwner && isDraft ? (
              <Button asChild size="sm">
                <Link href={`/recipes/${recipe.id}/publish`}>{t('addPhotosPublish')}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </header>

      {recipe.photos.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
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
      ) : null}

      <div className="grid gap-8 md:grid-cols-[1fr_1.4fr]">
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold">{t('ingredients')}</h2>
          <ul className="space-y-1.5">
            {recipe.ingredients.map((ing, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className="font-medium">
                  {ing.quantity} {ing.unit ?? ''}
                </span>
                <span className="text-muted-foreground">{ing.item}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold">{t('method')}</h2>
          <ol className="space-y-4">
            {recipe.steps.map((s) => (
              <li key={s.order} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {s.order}
                </span>
                <p className="pt-0.5 text-sm">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold">
          {t('comments', { count: recipe.commentCount })}
        </h2>
        {recipe.status === 'published' ? (
          <Card>
            <CardContent className="space-y-6 pt-6">
              <CommentForm recipeId={recipe.id} />
              <CommentThread comments={comments ?? []} />
            </CardContent>
          </Card>
        ) : (
          <p className="text-sm text-muted-foreground">{t('publishToComment')}</p>
        )}
      </section>
    </article>
  );
}
