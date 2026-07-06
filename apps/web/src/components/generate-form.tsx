'use client';

import { useState, useTransition } from 'react';
import { BookmarkPlus, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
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
  const t = useTranslations('generate');
  const locale = useLocale();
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
        setDraft(await generateRecipe({ prompt, servings, cuisine, dietary, locale }));
      } catch {
        toast.error(t('errorGenerate'));
      }
    });
  }

  function onBook() {
    if (!draft) return;
    startBook(async () => {
      try {
        await bookRecipe(draft);
      } catch {
        toast.error(t('errorBook'));
      }
    });
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <form action={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="prompt">{t('promptLabel')}</Label>
          <Textarea id="prompt" name="prompt" rows={3} placeholder={t('promptPlaceholder')} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="servings">{t('servings')}</Label>
            <Input id="servings" name="servings" type="number" min={1} placeholder="4" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cuisine">{t('cuisine')}</Label>
            <Input id="cuisine" name="cuisine" placeholder={t('cuisinePlaceholder')} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dietary">{t('dietary')}</Label>
          <Input id="dietary" name="dietary" placeholder={t('dietaryPlaceholder')} />
        </div>
        <Button type="submit" disabled={generating} className="w-full">
          {generating ? <Spinner /> : <Sparkles className="size-4" />}
          {generating ? t('submitting') : t('submit')}
        </Button>
      </form>

      <div>
        {draft ? (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                {draft.cuisine ? <Badge variant="accent">{draft.cuisine}</Badge> : null}
                {draft.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
              <CardTitle>{draft.title}</CardTitle>
              <p className="text-sm text-muted-foreground">{draft.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-1 font-medium">{t('ingredients')}</h4>
                <ul className="list-inside list-disc text-sm text-muted-foreground">
                  {draft.ingredients.map((ing, i) => (
                    <li key={i}>
                      {ing.quantity} {ing.unit ?? ''} {ing.item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-1 font-medium">{t('steps')}</h4>
                <ol className="list-inside list-decimal space-y-1 text-sm text-muted-foreground">
                  {draft.steps.map((s) => (
                    <li key={s.order}>{s.text}</li>
                  ))}
                </ol>
              </div>
              <Button onClick={onBook} disabled={booking} className="w-full">
                {booking ? <Spinner /> : <BookmarkPlus className="size-4" />}
                {t('book')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="flex h-full min-h-64 items-center justify-center rounded-lg border border-dashed border-border text-center text-sm text-muted-foreground">
            {t('previewEmpty')}
          </div>
        )}
      </div>
    </div>
  );
}
