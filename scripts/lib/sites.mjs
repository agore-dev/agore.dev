/** Shared site inventory for the crawler and the scheduled health check. */

// `markdown` records which origins serve the `{url}.md` endpoint. Both product
// sites do since the v2 rollout; the sample below asserts one page per origin.
export const SITES = [
  {
    id: 'hub',
    origin: 'https://agore.dev',
    sitemap: 'https://agore.dev/sitemap.xml',
    expectedSitemapUrls: 10,
    languages: ['/en', '/zh'],
    docs: false,
    markdown: false,
  },
  {
    id: 'skill',
    origin: 'https://skill.agore.dev',
    sitemap: 'https://skill.agore.dev/sitemap.xml',
    expectedSitemapUrls: 132,
    languages: ['/en', '/zh'],
    docs: true,
    markdown: true,
  },
  {
    id: 'eval',
    origin: 'https://eval.agore.dev',
    sitemap: 'https://eval.agore.dev/sitemap.xml',
    expectedSitemapUrls: 120,
    languages: ['/en', '/zh'],
    docs: true,
    markdown: true,
  },
];

export const ORIGINS = new Set(SITES.map((site) => site.origin));

export function siteForUrl(url) {
  return SITES.find((site) => url.startsWith(`${site.origin}/`) || url === site.origin);
}
