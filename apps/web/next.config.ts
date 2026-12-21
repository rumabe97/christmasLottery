import type { NextConfig } from 'next';
import './src/env';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // The prize engine is shipped as TypeScript source from the workspace.
  transpilePackages: ['@christmas-lottery/lottery-engine']
};

export default nextConfig;
