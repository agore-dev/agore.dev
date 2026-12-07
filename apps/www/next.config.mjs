import { createMDX } from 'fumadocs-mdx/next';

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ['@agore/ui'],
  poweredByHeader: false,
  agentRules: false,
  output: 'export',
  images: {
    unoptimized: true,
  },
};

const withMDX = createMDX();

export default withMDX(config);
