import { getTranslations } from 'next-intl/server';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@cookbook/ui';
import { RecipeCard } from '@/components/recipe-card';
import { currentUserId, serverApi } from '@/lib/api';
import type { RecipeDto } from '@/lib/types';

export const dynamic = 'force-dynamic';

function Grid({ recipes, empty }: { recipes: RecipeDto[]; empty: string }) {
  if (recipes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
        {empty}
      </div>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((r) => (
        <RecipeCard key={r.id} recipe={r} />
      ))}
    </div>
  );
}

export default async function CookbookPage() {
  const [t, api, userId] = await Promise.all([
    getTranslations('cookbook'),
    serverApi(),
    currentUserId(),
  ]);

  if (!userId) {
    return (
      <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
        {t('signInToSee')}
      </div>
    );
  }

  const [{ data: authored }, { data: bookmarked }] = await Promise.all([
    api.GET('/recipes/me/authored', {}),
    api.GET('/recipes/me/bookmarked', {}),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">{t('title')}</h1>
      <Tabs defaultValue="authored">
        <TabsList>
          <TabsTrigger value="authored">
            {t('created', { count: authored?.length ?? 0 })}
          </TabsTrigger>
          <TabsTrigger value="bookmarked">
            {t('booked', { count: bookmarked?.length ?? 0 })}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="authored">
          <Grid recipes={authored ?? []} empty={t('emptyCreated')} />
        </TabsContent>
        <TabsContent value="bookmarked">
          <Grid recipes={bookmarked ?? []} empty={t('emptyBooked')} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
