#!/usr/bin/env node
import { ORIGINS, SITES, siteForUrl } from './lib/sites.mjs';
import { fetchText, parseArgs } from './lib/registry.mjs';

/**
 * Full sitemap crawl across the three Agore origins.
 *
 *   node scripts/crawl-links.mjs
 *   node scripts/crawl-links.mjs --site hub --concurrency 8
 *
 * Every sitemap URL is fetched, its `<a href>` links are resolved, and links
 * that stay inside agore.dev / skill.agore.dev / eval.agore.dev are checked.
 * Documentation pages are also checked for the `{url}.md` convention.
 * External origins are reported as skipped, not fetched, so the check does
 * not depend on GitHub/X availability.
 */

const args = parseArgs(process.argv.slice(2));
const concurrency = Number(args.concurrency ?? 8);
const selected = args.site
  ? SITES.filter((site) => site.id === args.site)
  : SITES;

if (selected.length === 0) {
  console.error(`crawl-links: unknown --site ${args.site}`);
  process.exit(2);
}

const failures = [];
const skippedExternal = new Set();
const checkedPages = new Map();
const checkedMarkdown = new Map();

function parseLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) =>
    match[1].replace(/&amp;/g, '&'),
  );
}

async function fetchWithRetry(url, options = {}, retries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(45_000),
        redirect: 'follow',
      });
    } catch (error) {
      lastError = error;
      if (attempt < retries) await new Promise((done) => setTimeout(done, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

function extractLinks(html) {
  const links = [];
  for (const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)) {
    links.push(match[1] ?? match[2] ?? match[3]);
  }
  return links;
}

async function pool(items, limit, worker) {
  const queue = [...items];
  const running = [];
  while (queue.length > 0 || running.length > 0) {
    while (running.length < limit && queue.length > 0) {
      const item = queue.shift();
      const task = Promise.resolve()
        .then(() => worker(item))
        .finally(() => {
          const index = running.indexOf(task);
          if (index >= 0) running.splice(index, 1);
        });
      running.push(task);
    }
    await Promise.race(running);
  }
}

async function checkPage(url, source) {
  if (checkedPages.has(url)) return checkedPages.get(url);
  const promise = (async () => {
    try {
      const response = await fetchWithRetry(url, {
        headers: { 'User-Agent': 'agore-link-crawler/2' },
      });
      const text = response.headers.get('content-type')?.includes('text/html')
        ? await response.text()
        : '';
      if (!response.ok) {
        failures.push(`${response.status} ${url} (from ${source})`);
      }
      return { status: response.status, finalUrl: response.url, text };
    } catch (error) {
      failures.push(`FETCH ${url} (from ${source}): ${error.message}`);
      return { status: 0, finalUrl: url, text: '' };
    }
  })();
  checkedPages.set(url, promise);
  return promise;
}

async function checkMarkdown(url) {
  if (checkedMarkdown.has(url)) return checkedMarkdown.get(url);
  const promise = (async () => {
    const markdownUrl = `${url.replace(/\/$/, '')}.md`;
    try {
      const response = await fetchWithRetry(markdownUrl, {
        headers: {
          'User-Agent': 'agore-link-crawler/2',
          Accept: 'text/markdown, text/plain;q=0.9, */*;q=0.1',
        },
      });
      const body = await response.text();
      if (!response.ok) {
        failures.push(`${response.status} ${markdownUrl} (.md convention for ${url})`);
        return false;
      }
      const type = response.headers.get('content-type') ?? '';
      if (type.includes('text/html')) {
        failures.push(`HTML returned for ${markdownUrl} (.md convention for ${url})`);
        return false;
      }
      if (body.trim().length === 0) {
        failures.push(`empty body for ${markdownUrl} (.md convention for ${url})`);
        return false;
      }
      return true;
    } catch (error) {
      failures.push(`FETCH ${markdownUrl} (.md convention): ${error.message}`);
      return false;
    }
  })();
  checkedMarkdown.set(url, promise);
  return promise;
}

const sitemapUrls = [];
for (const site of selected) {
  try {
    const xml = await fetchText(site.sitemap, { retries: 3 });
    const locs = parseLocs(xml);
    console.log(`[crawl] ${site.id}: ${locs.length} sitemap URL(s)`);
    sitemapUrls.push(...locs);
  } catch (error) {
    failures.push(`SITEMAP ${site.sitemap}: ${error.message}`);
  }
}

const linkSources = new Map();
const pages = [...new Set(sitemapUrls)];

await pool(pages, concurrency, async (url) => {
  const result = await checkPage(url, 'sitemap');
  for (const href of extractLinks(result.text ?? '')) {
    if (!href || href.startsWith('#') || /^(mailto|tel|javascript|data):/i.test(href)) continue;
    let resolved;
    try {
      resolved = new URL(href, result.finalUrl || url);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(resolved.protocol)) continue;
    // Cloudflare rewrites emails to /cdn-cgi/l/email-protection; it is not a
    // content URL and returns 404 when fetched directly.
    if (resolved.pathname.startsWith('/cdn-cgi/')) continue;
    const target = resolved.toString().replace(/#.*$/, '');
    if (!ORIGINS.has(resolved.origin)) {
      skippedExternal.add(resolved.origin);
      continue;
    }
    if (!linkSources.has(target)) linkSources.set(target, url);
  }
});

const links = [...linkSources.keys()].filter((url) => !checkedPages.has(url));
await pool(links, concurrency, async (url) => {
  await checkPage(url, linkSources.get(url));
});

const docsPages = pages.filter(
  (url) => siteForUrl(url)?.markdown && new URL(url).pathname.includes('/docs'),
);
await pool(docsPages, concurrency, async (url) => {
  await checkMarkdown(url);
});

const checked = checkedPages.size;
console.log(
  `[crawl] checked ${checked} page(s), ${linkSources.size} linked URL(s), ${docsPages.length} .md URL(s)`,
);
if (skippedExternal.size > 0) {
  console.log(`[crawl] skipped external origins: ${[...skippedExternal].sort().join(', ')}`);
}

if (failures.length > 0) {
  console.error(`\n[crawl] ${failures.length} failure(s)`);
  for (const failure of [...new Set(failures)].sort()) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log('[crawl] ok: no 404/5xx in sitemap pages or internal/cross-site links');
