import Link from 'next/link';
import { BookMarked, ChefHat, Sparkles } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Avatar, AvatarFallback, AvatarImage, Badge, Button } from '@cookbook/ui';
import { auth, signIn, signOut } from '@/auth';
import { getAnonActorId } from '@/lib/actor';
import { LanguageSwitcher } from './language-switcher';
import { ThemeToggle } from './theme-toggle';

export async function Header() {
  const [t, session] = await Promise.all([getTranslations('header'), auth()]);
  const user = session?.user;
  const guestId = user ? null : await getAnonActorId();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold">
          <ChefHat className="size-6 text-primary" />
          CookBook
        </Link>

        <nav className="ml-2 hidden items-center gap-1 sm:flex">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/generate">
              <Sparkles className="size-4" /> {t('generate')}
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/me/cookbook">
              <BookMarked className="size-4" /> {t('cookbook')}
            </Link>
          </Button>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          {user ? (
            <div className="flex items-center gap-2">
              <Avatar>
                {user.image ? <AvatarImage src={user.image} alt={user.name ?? ''} /> : null}
                <AvatarFallback>{(user.name ?? user.email ?? '?').charAt(0)}</AvatarFallback>
              </Avatar>
              <form
                action={async () => {
                  'use server';
                  await signOut({ redirectTo: '/' });
                }}
              >
                <Button variant="outline" size="sm" type="submit">
                  {t('signOut')}
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {guestId ? (
                <Badge variant="secondary" title={t('guestTooltip')}>
                  {t('guest')}
                </Badge>
              ) : null}
              <form
                action={async () => {
                  'use server';
                  await signIn('google', { redirectTo: '/' });
                }}
              >
                <Button size="sm" type="submit">
                  {guestId ? t('saveSignIn') : t('signIn')}
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
