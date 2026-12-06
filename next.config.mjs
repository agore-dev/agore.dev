import { createMDX } from 'fumadocs-mdx/next';

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  output: 'export',
  images: {
    unoptimized: true,
  },
};

const withMDX = createMDX();

export default withMDX(config);
