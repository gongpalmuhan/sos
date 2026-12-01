import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@sos/shared'],
  poweredByHeader: false,
  // Integration tests run their own dev server; a separate build dir keeps it apart from `pnpm dev:server`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
};

export default nextConfig;
