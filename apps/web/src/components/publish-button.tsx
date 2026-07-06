'use client';

import { useTransition } from 'react';
import { Rocket } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Spinner, toast } from '@cookbook/ui';
import { publishRecipe } from '@/lib/actions';

export function PublishButton({ recipeId, disabled }: { recipeId: string; disabled: boolean }) {
  const t = useTranslations('publish');
  const [pending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      try {
        await publishRecipe(recipeId);
      } catch {
        toast.error(t('errorPublish'));
      }
    });
  }

  return (
    <Button onClick={onClick} disabled={disabled || pending}>
      {pending ? <Spinner /> : <Rocket className="size-4" />}
      {t('publish')}
    </Button>
  );
}
