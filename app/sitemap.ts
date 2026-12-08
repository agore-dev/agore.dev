import type { MetadataRoute } from 'next';
import { getPosts } from '@/lib/blog';
import { localePath, locales } from '@/lib/i18n/config';
import { products } from '@/lib/product-config';
import { getDocsSource } from '@/lib/sources';
import { siteUrl } from '@/lib/shared';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const now = new Date();

  const push = (
    path: string,
    locale: 'en' | 'zh',
    options: {
      lastModified?: Date;
      changeFrequency?: MetadataRoute.Sitemap[number]['changeFrequency'];
      priority?: number;
    } = {},
  ) => {
    entries.push({
      url: `${siteUrl}${localePath(locale, path)}`,
      lastModified: options.lastModified ?? now,
      changeFrequency: options.changeFrequency ?? 'monthly',
      priority: options.priority,
      alternates: {
        languages: {
          en: `${siteUrl}${localePath('en', path)}`,
          zh: `${siteUrl}${localePath('zh', path)}`,
        },
      },
    });
  };

  for (const locale of locales) {
    push('/', locale, { changeFrequency: 'weekly', priority: 1 });
    push('/projects', locale, { priority: 0.9 });
    push('/docs', locale, { priority: 0.9 });
    push('/blog', locale, { priority: 0.8 });

    for (const post of getPosts(locale)) {
      push(`/blog/${post.slugs[0]}`, locale, {
        lastModified: new Date(post.data.date),
        changeFrequency: 'yearly',
        priority: 0.6,
      });
    }

    for (const product of products) {
      push(`/${product}`, locale, { priority: 0.9 });
      for (const page of getDocsSource(product).getPages(locale)) {
        push(page.url.replace(/^\/(en|zh)/, ''), locale, {
          priority: page.slugs.length === 0 ? 0.8 : 0.6,
        });
      }
    }
  }

  return Array.from(new Map(entries.map((entry) => [entry.url, entry])).values());
}
