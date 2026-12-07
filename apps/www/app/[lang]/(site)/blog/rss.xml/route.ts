import { getPosts } from '@/lib/blog';
import { isLocale, localePath, locales, type Locale } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { siteConfig } from '@/lib/shared';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string }> },
) {
  const { lang } = await params;
  if (!isLocale(lang)) {
    return new Response(null, { status: 404 });
  }
  const locale = lang as Locale;
  const dict = getDictionaryFor(locale);
  const copy = dict.blogPage;
  const posts = getPosts(locale);
  const blogUrl = `${siteConfig.url}${localePath(locale, '/blog')}`;
  const feedUrl = `${siteConfig.url}${localePath(locale, '/blog/rss.xml')}`;

  const items = posts
    .map((post) => {
      const url = `${siteConfig.url}${post.url}`;
      return `<item>
  <title>${escapeXml(post.data.title)}</title>
  <link>${url}</link>
  <guid isPermaLink="true">${url}</guid>
  <pubDate>${new Date(post.data.date).toUTCString()}</pubDate>
  <description>${escapeXml(post.data.description ?? '')}</description>
  <author>${escapeXml(post.data.author)}</author>
</item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${escapeXml(copy.rssTitle)}</title>
  <link>${blogUrl}</link>
  <description>${escapeXml(copy.rssDescription)}</description>
  <language>${locale === 'zh' ? 'zh-CN' : 'en'}</language>
  <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
  ${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
