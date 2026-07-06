import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { Toaster } from '@cookbook/ui';
import './globals.css';
import { ServiceWorker } from '@/components/service-worker';
import { ThemeScript } from '@/components/theme-script';

export const metadata: Metadata = {
  title: 'SKLAD — home cookbook',
  description: 'A home cookbook, menu and planner: recipes, products, and meal planning.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'SKLAD', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  themeColor: '#6F8F5F',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <ThemeScript />
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
          <Toaster />
          <ServiceWorker />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
