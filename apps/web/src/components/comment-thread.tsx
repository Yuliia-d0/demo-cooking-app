import { getFormatter, getTranslations } from 'next-intl/server';
import { Avatar, AvatarFallback, AvatarImage } from '@cookbook/ui';
import type { CommentDto } from '@/lib/types';

export async function CommentThread({ comments }: { comments: CommentDto[] }) {
  const [t, format] = await Promise.all([getTranslations('comment'), getFormatter()]);

  if (comments.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('empty')}</p>;
  }
  return (
    <ul className="space-y-4">
      {comments.map((c) => (
        <li key={c.id} className="flex gap-3">
          <Avatar className="size-8">
            {c.author.image ? <AvatarImage src={c.author.image} alt={c.author.name ?? ''} /> : null}
            <AvatarFallback>{(c.author.name ?? '?').charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-medium">{c.author.name ?? 'Anonymous'}</span>
              <span className="text-xs text-muted-foreground">
                {format.relativeTime(new Date(c.createdAt))}
              </span>
            </div>
            <p className="text-sm text-foreground/90">{c.body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
