import { getTranslations } from 'next-intl/server';
import { GenerateForm } from '@/components/generate-form';

export default async function GeneratePage() {
  const t = await getTranslations('generate');
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">{t('title')}</h1>
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>
      <GenerateForm />
    </div>
  );
}
