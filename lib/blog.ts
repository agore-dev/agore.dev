import { defineDocs } from 'fumadocs-mdx/macro';
import { loader } from 'fumadocs-core/source';
import { frontmatterSchema } from 'fumadocs-mdx/config';
import { metaSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';
import type { Locale } from './i18n/config';

const schema = frontmatterSchema.extend({
  date: z.string(),
  author: z.string().default('Agore'),
  role: z.string().optional(),
  tags: z.array(z.string()).default([]),
  readingTime: z.string().optional(),
  featured: z.boolean().default(false),
});

const enBlog = defineDocs({
  dir: 'content/blog/en',
  docs: { schema },
  meta: { schema: metaSchema },
});

const zhBlog = defineDocs({
  dir: 'content/blog/zh',
  docs: { schema },
  meta: { schema: metaSchema },
});

const enSource = loader({
  baseUrl: '/en/blog',
  source: enBlog.toFumadocsSource(),
});

const zhSource = loader({
  baseUrl: '/zh/blog',
  source: zhBlog.toFumadocsSource(),
});

const sources = { en: enSource, zh: zhSource } as const;

export function getBlogSource(locale: Locale) {
  return sources[locale];
}

export function getPosts(locale: Locale) {
  return getBlogSource(locale)
    .getPages()
    .filter((page) => page.slugs.length > 0)
    .sort((a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime());
}

export function getPost(locale: Locale, slug: string[]) {
  return getBlogSource(locale).getPage(slug);
}

export function getRelatedPosts(locale: Locale, slug: string[], limit = 3) {
  return getPosts(locale)
    .filter((post) => post.slugs.join('/') !== slug.join('/'))
    .slice(0, limit);
}
