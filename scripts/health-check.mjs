#!/usr/bin/env node
/**
 * Scheduled live health check for the three Agore sites (no hardcoded counts).
 * Asserts language roots, non-empty sitemap/llms.txt, registry JSON shape and
 * sampled Markdown responses.
 */
const SITES = [
  { id: 'hub', origin: 'https://agore.dev', languages: ['/en', '/zh'], markdown: false },
  { id: 'skill', origin: 'https://skill.agore.dev', languages: ['/en', '/zh'], markdown: true },
  { id: 'eval', origin: 'https://eval.agore.dev', languages: ['/en', '/zh'], markdown: true },
];

const failures = [];
let checks = 0;

async function get(url, label = url, retries = 2) {
  checks += 1;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'agore-health/3' },
        signal: AbortSignal.timeout(30_000),
        redirect: 'follow',
      });
      const body = await response.text();
      if (!response.ok) {
        failures.push(`${label}: HTTP ${response.status}`);
      }
      return { response, body };
    } catch (error) {
      if (attempt === retries) failures.push(`${label}: ${error.message}`);
      else await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }
  return { response: null, body: '' };
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));

for (const site of SITES) {
  for (const language of site.languages) {
    await get(`${site.origin}${language}`, `${site.id}${language}`);
  }
  const llms = await get(`${site.origin}/llms.txt`, `${site.id}/llms.txt`);
  checks += 1;
  if (llms.body.trim().length === 0) failures.push(`${site.id}/llms.txt: empty body`);

  const sitemap = await get(`${site.origin}/sitemap.xml`, `${site.id}/sitemap.xml`);
  const urls = locs(sitemap.body);
  checks += 1;
  if (urls.length === 0) failures.push(`${site.id}/sitemap.xml: no URLs`);
  for (const url of urls.slice(0, 1)) {
    checks += 1;
    if (new URL(url).origin !== site.origin) failures.push(`${site.id}/sitemap.xml: off-origin ${url}`);
  }

  if (site.markdown) {
    const docs = urls.filter((url) => new URL(url).pathname.includes('/docs'));
    for (const url of docs.slice(0, 2)) {
      const mdUrl = `${url.replace(/\/$/, '')}.md`;
      const { response, body } = await get(mdUrl, `${site.id} ${mdUrl}`);
      checks += 1;
      if (response?.ok && (body.trim().length === 0 || response.headers.get('content-type')?.includes('text/html'))) {
        failures.push(`${mdUrl}: expected markdown body`);
      }
    }
  }
}

for (const name of ['registry.json', 'agore-tokens.json', 'agore-header.json', 'agore-shell.json']) {
  const { response, body } = await get(`https://agore.dev/r/${name}`, `/r/${name}`);
  checks += 1;
  if (!response?.ok) continue;
  try {
    const payload = JSON.parse(body);
    if (name === 'registry.json') {
      checks += 1;
      if (!Array.isArray(payload.items) || payload.items.length === 0) failures.push('/r/registry.json: no items');
    } else if (name !== 'agore-shell.json') {
      checks += 1;
      if (!payload.name || !Array.isArray(payload.files) || payload.files.length === 0) {
        failures.push(`/r/${name}: unexpected item shape`);
      }
    }
  } catch (error) {
    failures.push(`/r/${name}: invalid JSON (${error.message})`);
  }
}

if (failures.length > 0) {
  console.error(`[health] ${failures.length} failure(s) across ${checks} check(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`[health] ok: ${checks} check(s) passed`);
