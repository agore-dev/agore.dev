import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  // Static export: the whole site is plain files under `out/`.
  output: 'export',
  images: {
    unoptimized: true,
  },
};

export default withMDX(config);
