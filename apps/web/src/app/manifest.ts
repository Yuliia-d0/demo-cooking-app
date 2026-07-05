import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CookBook — AI Recipes',
    short_name: 'CookBook',
    description: 'Generate, book, and share AI cooking recipes.',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf7f2',
    theme_color: '#E8743B',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
    ],
  };
}
