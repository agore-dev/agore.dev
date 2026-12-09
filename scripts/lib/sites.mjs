/** Shared site inventory for the crawler and the scheduled health check. */

// `markdown` records which origins currently serve the `{url}.md` endpoint.
// eval.agore.dev does not yet expose it; enable it here when that site ships.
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
    expectedSitemapUrls: 133,
    languages: ['/en', '/zh'],
    docs: true,
    markdown: true,
  },
  {
    id: 'eval',
    origin: 'https://eval.agore.dev',
    sitemap: 'https://eval.agore.dev/sitemap.xml',
    expectedSitemapUrls: 121,
    languages: ['/en', '/zh'],
    docs: true,
    markdown: false,
  },
];

export const ORIGINS = new Set(SITES.map((site) => site.origin));

export function siteForUrl(url) {
  return SITES.find((site) => url.startsWith(`${site.origin}/`) || url === site.origin);
}
