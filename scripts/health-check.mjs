#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { SITES } from './lib/sites.mjs';

/**
 * Scheduled platform health check.
 *
 *   node scripts/health-check.mjs
 *
 * Asserts the public contract the three sites and the registry depend on:
 * language roots, llms.txt, sitemap sizes, registry v1 + v2 endpoints, the
 * immutable token artifact and sampled `{url}.md` responses.
 */

const failures = [];
let checks = 0;

const sha256 = (value) => createHash('sha256').update(value, 'utf8').digest('hex');

async function get(url, { expect = 200, label = url, retries = 3 } = {}) {
  checks += 1;
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'agore-health/2' },
        signal: AbortSignal.timeout(45_000),
        redirect: 'follow',
      });
      const body = await response.text();
      if (response.status !== expect) {
        if (attempt < retries && response.status >= 500) throw new Error(`HTTP ${response.status}`);
        failures.push(`${label}: expected ${expect}, got ${response.status}`);
      } else {
        console.log(`  ok ${response.status} ${label}`);
      }
      return { response, body };
    } catch (error) {
      lastError = error;
      if (attempt < retries) await new Promise((done) => setTimeout(done, 600 * (attempt + 1)));
    }
  }
  failures.push(`${label}: ${lastError?.message ?? lastError}`);
  return { response: null, body: '' };
}

async function json(url, label = url) {
  const { response, body } = await get(url, { label });
  if (!response?.ok) return null;
  try {
    return JSON.parse(body);
  } catch (error) {
    failures.push(`${label}: invalid JSON (${error.message})`);
    return null;
  }
}

function locs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) =>
    match[1].replace(/&amp;/g, '&'),
  );
}

console.log('\nSite roots and LLM indexes');
for (const site of SITES) {
  for (const language of site.languages) {
    await get(`${site.origin}${language}`, { label: `${site.id}${language}` });
  }
  const { body } = await get(`${site.origin}/llms.txt`, { label: `${site.id}/llms.txt` });
  if (body.trim().length === 0) failures.push(`${site.id}/llms.txt: empty body`);
}

console.log('\nSitemap sizes');
const sitemaps = new Map();
for (const site of SITES) {
  const { body } = await get(site.sitemap, { label: `${site.id}/sitemap.xml` });
  const urls = locs(body);
  sitemaps.set(site.id, urls);
  checks += 1;
  if (urls.length !== site.expectedSitemapUrls) {
    failures.push(
      `${site.id}/sitemap.xml: expected ${site.expectedSitemapUrls} URLs, got ${urls.length}`,
    );
  } else {
    console.log(`  ok ${urls.length} URLs ${site.id}/sitemap.xml`);
  }
}

console.log('\nRegistry channels');
const registryV1 = [
  'registry.json',
  'agore-mark.json',
  'agore-tokens.json',
  'agore-footer.json',
  'agore-status-card.json',
];
const registryV2 = [
  'registry.json',
  'agore-mark.json',
  'agore-tokens.json',
  'agore-footer.json',
  'agore-status-card.json',
  'agore-header.json',
  'agore-button.json',
  'agore-input.json',
  'agore-diagram-renderer.json',
];

for (const [name, items] of [
  ['v1', registryV1],
  ['v2', registryV2],
]) {
  for (const file of items) {
    const url = `https://agore.dev/r/${name}/${file}`;
    const payload = await json(url, `/r/${name}/${file}`);
    if (!payload) continue;
    if (file === 'registry.json') {
      if (!Array.isArray(payload.items) || payload.items.length !== items.length - 1) {
        failures.push(`/r/${name}/registry.json: unexpected item count`);
      }
      continue;
    }
    const expectedName = file.replace(/\.json$/, '');
    if (payload.name !== expectedName) {
      failures.push(`/r/${name}/${file}: name is ${payload.name}`);
    }
    if (file !== 'agore-tokens.json') {
      if (!Array.isArray(payload.files) || payload.files.length === 0) {
        failures.push(`/r/${name}/${file}: no files`);
      }
      for (const itemFile of payload.files ?? []) {
        if (typeof itemFile.content !== 'string' || itemFile.content.length === 0) {
          failures.push(`/r/${name}/${file}: ${itemFile.path} has no inlined content`);
        }
      }
    } else {
      const tokens = Object.values(payload.cssVars ?? {}).flatMap((group) => Object.keys(group));
      const core = tokens.filter((token) => !token.startsWith('agore-'));
      if (core.length > 0) {
        failures.push(`/r/${name}/agore-tokens.json: non-namespaced tokens ${core.join(', ')}`);
      }
    }
    if (name === 'v2') {
      const unversioned = (payload.registryDependencies ?? []).filter((dependency) =>
        /\/r\/(?!v2\/)/.test(dependency),
      );
      if (unversioned.length > 0) {
        failures.push(`/r/v2/${file}: unversioned dependencies ${unversioned.join(', ')}`);
      }
    }
  }
}

console.log('\nImmutable tokens artifact');
const tokensCss = await get('https://agore.dev/tokens/v2.css', { label: '/tokens/v2.css' });
const tokensManifest = await json('https://agore.dev/tokens/v2.json', '/tokens/v2.json');
if (tokensManifest) {
  const digest = sha256(tokensCss.body);
  if (digest !== tokensManifest.sha256) {
    failures.push(`/tokens/v2.css: sha256 ${digest} != manifest ${tokensManifest.sha256}`);
  } else {
    console.log(`  ok sha256 ${digest.slice(0, 12)}`);
  }
  checks += 1;
  if (!tokensCss.body.includes('--agore-mint')) failures.push('/tokens/v2.css: missing --agore-mint');
  if (!tokensCss.body.includes('--background')) failures.push('/tokens/v2.css: missing core tokens');
  if (tokensManifest.immutable) {
    const immutable = await get(`https://agore.dev${tokensManifest.immutable}`, {
      label: tokensManifest.immutable,
    });
    if (sha256(immutable.body) !== tokensManifest.sha256) {
      failures.push(`${tokensManifest.immutable}: content hash does not match manifest`);
    }
  }
}

console.log('\nHub llms.txt consistency');
const hubLlms = await get('https://agore.dev/llms.txt', { label: 'hub/llms.txt' });
const englishLines = hubLlms.body.split('\n').filter((line) => line.includes('English'));
checks += 1;
if (englishLines.length !== 2) {
  failures.push(`hub/llms.txt: expected 2 English doc links, got ${englishLines.length}`);
}

console.log('\nSampled {url}.md convention');
for (const site of SITES.filter((candidate) => candidate.markdown)) {
  const docs = (sitemaps.get(site.id) ?? []).filter((url) => new URL(url).pathname.includes('/docs'));
  for (const url of docs.slice(0, 2)) {
    const markdownUrl = `${url.replace(/\/$/, '')}.md`;
    const { response, body } = await get(markdownUrl, { label: `${site.id} .md sample` });
    if (response?.ok && body.trim().length === 0) {
      failures.push(`${markdownUrl}: empty markdown body`);
    }
    if (response?.headers.get('content-type')?.includes('text/html')) {
      failures.push(`${markdownUrl}: returned HTML, not markdown`);
    }
  }
}

if (failures.length > 0) {
  console.error(`\n[health] ${failures.length} failure(s) across ${checks} check(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`\n[health] ok: ${checks} check(s) passed`);
