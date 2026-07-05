import type { NextConfig } from 'next';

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

export default nextConfig;
