import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { Toaster } from '@cookbook/ui';
import { auth } from '@/auth';
import './globals.css';
import { ClaimOnLogin } from '@/components/claim-on-login';
import { Header } from '@/components/header';
import { ServiceWorker } from '@/components/service-worker';
import { ThemeScript } from '@/components/theme-script';

export const metadata: Metadata = {
  title: 'CookBook — AI recipes you can book & share',
  description:
    'Generate cooking recipes with AI, book the ones you love, and publish your own with photos and comments.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'CookBook', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  themeColor: '#E8743B',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [session, locale, messages] = await Promise.all([auth(), getLocale(), getMessages()]);
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ThemeScript />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Header />
          <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6">{children}</main>
          <Toaster />
          <ServiceWorker />
          {session?.user?.id ? <ClaimOnLogin /> : null}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
