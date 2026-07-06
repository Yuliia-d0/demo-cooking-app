'use client';

import { useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Spinner, Textarea } from '@cookbook/ui';
import { addComment } from '@/lib/actions';

function SubmitButton() {
  const t = useTranslations('comment');
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? <Spinner /> : <Send className="size-4" />}
      {t('post')}
    </Button>
  );
}

export function CommentForm({ recipeId }: { recipeId: string }) {
  const t = useTranslations('comment');
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={ref}
      action={async (formData) => {
        await addComment(recipeId, formData);
        ref.current?.reset();
      }}
      className="space-y-2"
    >
      <Textarea name="body" rows={2} placeholder={t('placeholder')} required />
      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}
