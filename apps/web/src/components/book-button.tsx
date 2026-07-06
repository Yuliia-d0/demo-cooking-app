'use client';

import { useTransition } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, toast } from '@cookbook/ui';
import { toggleBookmark } from '@/lib/actions';

export function BookButton({
  recipeId,
  bookmarked,
  count,
}: {
  recipeId: string;
  bookmarked: boolean;
  count: number;
}) {
  const t = useTranslations('book');
  const [pending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      try {
        await toggleBookmark(recipeId, !bookmarked);
        toast.success(bookmarked ? t('toastRemoved') : t('toastBooked'));
      } catch {
        toast.error(t('error'));
      }
    });
  }

  return (
    <Button
      variant={bookmarked ? 'secondary' : 'outline'}
      size="sm"
      onClick={onClick}
      disabled={pending}
    >
      {bookmarked ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
      {count > 0 ? count : t('book')}
    </Button>
  );
}
