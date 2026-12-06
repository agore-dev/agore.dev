import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/shared';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Agore — Open-Source Ecosystem for Agentic AI',
    short_name: 'Agore',
    description: siteConfig.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#0b1017',
    theme_color: '#0b1017',
    icons: [
      {
        src: '/app-icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}