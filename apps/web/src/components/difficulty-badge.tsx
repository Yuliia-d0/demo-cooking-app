import { getTranslations } from 'next-intl/server';
import { Badge } from '@cookbook/ui';

const VARIANT = {
  easy: 'success',
  medium: 'default',
  hard: 'destructive',
} as const;

export async function DifficultyBadge({
  difficulty,
}: {
  difficulty: 'easy' | 'medium' | 'hard' | null;
}) {
  if (!difficulty) return null;
  const t = await getTranslations('difficulty');
  return <Badge variant={VARIANT[difficulty]}>{t(difficulty)}</Badge>;
}
