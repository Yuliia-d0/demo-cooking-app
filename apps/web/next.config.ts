import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  // Workspace TS packages are shipped as source; let Next compile them.
  transpilePackages: ['@cookbook/ui', '@cookbook/api-client', '@cookbook/db'],
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: 'api' }, // docker-compose service name
    ],
  },
};

export default withNextIntl(nextConfig);
