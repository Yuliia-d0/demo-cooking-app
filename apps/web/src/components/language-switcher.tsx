'use client';

import { useTransition } from 'react';
import { Check, Globe } from 'lucide-react';
import { useLocale } from 'next-intl';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@cookbook/ui';
import { setLocale } from '@/i18n/actions';
import { localeNames, locales, type Locale } from '@/i18n/config';

export function LanguageSwitcher() {
  const current = useLocale() as Locale;
  const [pending, start] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Language" disabled={pending}>
          <Globe />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {locales.map((l) => (
          <DropdownMenuItem
            key={l}
            onClick={() => start(() => void setLocale(l))}
            className="justify-between gap-6"
          >
            {localeNames[l]}
            {l === current ? <Check className="size-4" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
