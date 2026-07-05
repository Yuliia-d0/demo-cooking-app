import { Badge } from '@cookbook/ui';

const VARIANT = {
  easy: 'success',
  medium: 'default',
  hard: 'destructive',
} as const;

export function DifficultyBadge({ difficulty }: { difficulty: 'easy' | 'medium' | 'hard' | null }) {
  if (!difficulty) return null;
  return <Badge variant={VARIANT[difficulty]}>{difficulty}</Badge>;
}
