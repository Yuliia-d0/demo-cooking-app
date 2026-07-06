import Link from 'next/link';
import { Clock, MessageCircle, Utensils } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Badge, Card } from '@cookbook/ui';
import type { RecipeDto } from '@/lib/types';
import { DifficultyBadge } from './difficulty-badge';

export async function RecipeCard({ recipe }: { recipe: RecipeDto }) {
  const t = await getTranslations('recipe');
  const cover = recipe.photos[0];
  const totalTime = (recipe.prepTimeMin ?? 0) + (recipe.cookTimeMin ?? 0);

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <Link href={`/recipes/${recipe.id}`}>
        <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover.url}
              alt={cover.caption ?? recipe.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Utensils className="size-10" />
            </div>
          )}
        </div>
        <div className="space-y-2 p-4">
          <div className="flex items-center gap-2">
            {recipe.cuisine ? <Badge variant="accent">{recipe.cuisine}</Badge> : null}
            <DifficultyBadge difficulty={recipe.difficulty} />
          </div>
          <h3 className="font-display text-lg font-semibold leading-tight">{recipe.title}</h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">{recipe.description}</p>
          <div className="flex items-center gap-4 pt-1 text-xs text-muted-foreground">
            {totalTime > 0 ? (
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" /> {t('minShort', { count: totalTime })}
              </span>
            ) : null}
            <span className="flex items-center gap-1">
              <MessageCircle className="size-3.5" /> {recipe.commentCount}
            </span>
            {recipe.author?.name ? (
              <span className="ml-auto truncate">{t('by', { name: recipe.author.name })}</span>
            ) : null}
          </div>
        </div>
      </Link>
    </Card>
  );
}
