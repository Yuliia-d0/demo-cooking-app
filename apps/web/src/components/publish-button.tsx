'use client';

import { useTransition } from 'react';
import { Rocket } from 'lucide-react';
import { Button, Spinner, toast } from '@cookbook/ui';
import { publishRecipe } from '@/lib/actions';

export function PublishButton({ recipeId, disabled }: { recipeId: string; disabled: boolean }) {
  const [pending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      try {
        await publishRecipe(recipeId);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Publish failed');
      }
    });
  }

  return (
    <Button onClick={onClick} disabled={disabled || pending}>
      {pending ? <Spinner /> : <Rocket className="size-4" />}
      Publish
    </Button>
  );
}
