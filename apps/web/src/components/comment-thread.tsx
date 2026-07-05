import { Avatar, AvatarFallback, AvatarImage } from '@cookbook/ui';
import type { CommentDto } from '@/lib/types';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function CommentThread({ comments }: { comments: CommentDto[] }) {
  if (comments.length === 0) {
    return <p className="text-sm text-muted-foreground">No comments yet — be the first.</p>;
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
              <span className="text-xs text-muted-foreground">{timeAgo(c.createdAt)}</span>
            </div>
            <p className="text-sm text-foreground/90">{c.body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
