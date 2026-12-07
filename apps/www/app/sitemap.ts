import { getPosts } from '@/lib/blog';
import { localePath, locales } from '@/lib/i18n/config';
import { siteUrl } from '@/lib/shared';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/projects', '/blog'];
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of paths) {
      entries.push({
        url: `${siteUrl}${localePath(locale, path)}`,
        lastModified: new Date(),
        changeFrequency: path === '/' ? 'weekly' : 'monthly',
        priority: path === '/' ? 1 : path === '/projects' ? 0.9 : 0.8,
        alternates: {
          languages: {
            en: `${siteUrl}${localePath('en', path)}`,
            zh: `${siteUrl}${localePath('zh', path)}`,
          },
        },
      });
    }

    for (const post of getPosts(locale)) {
      entries.push({
        url: `${siteUrl}${post.url}`,
        lastModified: new Date(post.data.date),
        changeFrequency: 'yearly',
        priority: 0.6,
        alternates: {
          languages: {
            en: `${siteUrl}${localePath('en', `/blog/${post.slugs[0]}`)}`,
            zh: `${siteUrl}${localePath('zh', `/blog/${post.slugs[0]}`)}`,
          },
        },
      });
    }
  }

  return Array.from(new Map(entries.map((entry) => [entry.url, entry])).values());
}