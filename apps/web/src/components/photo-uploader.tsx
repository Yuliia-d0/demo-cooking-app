'use client';

import { useRef, useState, useTransition } from 'react';
import { ImagePlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Spinner, toast } from '@cookbook/ui';
import { uploadPhoto } from '@/lib/actions';

export function PhotoUploader({ recipeId }: { recipeId: string }) {
  const t = useTranslations('publish');
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [caption, setCaption] = useState('');

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    if (caption) formData.append('caption', caption);
    startTransition(async () => {
      try {
        await uploadPhoto(recipeId, formData);
        toast.success(t('toastPhotoAdded'));
        setCaption('');
        if (inputRef.current) inputRef.current.value = '';
      } catch {
        toast.error(t('errorUpload'));
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={onFile}
        className="hidden"
        id="photo-input"
      />
      <Button
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={pending}
        type="button"
      >
        {pending ? <Spinner /> : <ImagePlus className="size-4" />}
        {t('addPhoto')}
      </Button>
    </div>
  );
}
