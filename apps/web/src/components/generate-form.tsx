'use client';

import { useState, useTransition } from 'react';
import { BookmarkPlus, Sparkles } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Spinner,
  Textarea,
  toast,
} from '@cookbook/ui';
import { bookRecipe, generateRecipe } from '@/lib/actions';
import type { RecipeDraftDto } from '@/lib/types';

export function GenerateForm() {
  const [draft, setDraft] = useState<RecipeDraftDto | null>(null);
  const [generating, startGenerate] = useTransition();
  const [booking, startBook] = useTransition();

  function onSubmit(formData: FormData) {
    const prompt = String(formData.get('prompt') ?? '').trim();
    if (!prompt) return;
    const servings = Number(formData.get('servings')) || undefined;
    const cuisine = String(formData.get('cuisine') ?? '').trim() || undefined;
    const dietaryRaw = String(formData.get('dietary') ?? '').trim();
    const dietary = dietaryRaw ? dietaryRaw.split(',').map((s) => s.trim()) : undefined;

    startGenerate(async () => {
      try {
        setDraft(await generateRecipe({ prompt, servings, cuisine, dietary }));
      } catch {
        toast.error('Generation failed. Are you signed in and is an AI key configured?');
      }
    });
  }

  function onBook() {
    if (!draft) return;
    startBook(async () => {
      try {
        await bookRecipe(draft);
      } catch {
        toast.error('Could not save. Please sign in first.');
      }
    });
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <form action={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="prompt">What do you feel like cooking?</Label>
          <Textarea
            id="prompt"
            name="prompt"
            rows={3}
            placeholder="A cozy one-pot autumn soup with squash and sage…"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="servings">Servings</Label>
            <Input id="servings" name="servings" type="number" min={1} placeholder="4" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cuisine">Cuisine</Label>
            <Input id="cuisine" name="cuisine" placeholder="Italian" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dietary">Dietary (comma-separated)</Label>
          <Input id="dietary" name="dietary" placeholder="vegetarian, gluten-free" />
        </div>
        <Button type="submit" disabled={generating} className="w-full">
          {generating ? <Spinner /> : <Sparkles className="size-4" />}
          {generating ? 'Cooking up ideas…' : 'Generate recipe'}
        </Button>
      </form>

      <div>
        {draft ? (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                {draft.cuisine ? <Badge variant="accent">{draft.cuisine}</Badge> : null}
                {draft.tags.map((t) => (
                  <Badge key={t} variant="secondary">
                    {t}
                  </Badge>
                ))}
              </div>
              <CardTitle>{draft.title}</CardTitle>
              <p className="text-sm text-muted-foreground">{draft.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-1 font-medium">Ingredients</h4>
                <ul className="list-inside list-disc text-sm text-muted-foreground">
                  {draft.ingredients.map((ing, i) => (
                    <li key={i}>
                      {ing.quantity} {ing.unit ?? ''} {ing.item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-1 font-medium">Steps</h4>
                <ol className="list-inside list-decimal space-y-1 text-sm text-muted-foreground">
                  {draft.steps.map((s) => (
                    <li key={s.order}>{s.text}</li>
                  ))}
                </ol>
              </div>
              <Button onClick={onBook} disabled={booking} className="w-full">
                {booking ? <Spinner /> : <BookmarkPlus className="size-4" />}
                Book it to my cookbook
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="flex h-full min-h-64 items-center justify-center rounded-lg border border-dashed border-border text-center text-sm text-muted-foreground">
            Your generated recipe will appear here.
          </div>
        )}
      </div>
    </div>
  );
}
