import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keeps Next from guessing the workspace root when this folder sits inside another repo.
  outputFileTracingRoot: fileURLToPath(new URL('.', import.meta.url)),
  experimental: {
    serverActions: { bodySizeLimit: '5mb' },
  },
};

export default nextConfig;
