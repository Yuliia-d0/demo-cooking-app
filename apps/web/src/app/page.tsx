import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { Button } from '@cookbook/ui';
import { RecipeCard } from '@/components/recipe-card';
import { serverApi } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function FeedPage() {
  const api = await serverApi();
  const { data } = await api.GET('/recipes', {});
  const recipes = data?.items ?? [];

  return (
    <div className="space-y-6">
      <section className="flex flex-col items-start gap-3 rounded-lg border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Fresh from the kitchen</h1>
          <p className="text-sm text-muted-foreground">
            AI-generated recipes, booked and published by the community.
          </p>
        </div>
        <Button asChild>
          <Link href="/generate">
            <Sparkles className="size-4" /> Generate a recipe
          </Link>
        </Button>
      </section>

      {recipes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
          No published recipes yet. Generate one, book it, add a photo, and publish!
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </div>
  );
}
