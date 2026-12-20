#!/usr/bin/env node
/**
 * Local static-export verification for agore.dev (no network).
 * Checks sitemap.xml, canonical/hreflang, internal links, llms/robots/redirects
 * and every registry JSON published under out/r/.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const out = path.resolve(process.cwd(), 'out');
const failures = [];
let checks = 0;

function check(ok, message) {
  checks += 1;
  if (!ok) failures.push(message);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    return statSync(file).isDirectory() ? walk(file) : [file];
  });
}

function attr(tag, name) {
  return tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1] ?? null;
}

if (!existsSync(out)) {
  console.error('[export] out/ is missing; run pnpm build first');
  process.exit(1);
}

const files = walk(out);
const htmlFiles = files.filter((file) => file.endsWith('.html'));
const sitemap = readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
check(locs.length > 0, 'sitemap.xml lists no URLs');
const origin = locs.length ? new URL(locs[0]).origin : '';
check(new Set(locs).size === locs.length, 'sitemap.xml contains duplicate URLs');

function resolveLocal(urlPath) {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  const relative = clean.replace(/^\//, '');
  const candidates = relative === '' ? ['index.html'] : [relative, `${relative}.html`, `${relative}/index.html`];
  return candidates.find((candidate) => {
    const full = path.join(out, candidate);
    return existsSync(full) && statSync(full).isFile();
  });
}

const canonicalOwners = new Map();
const links = new Set();
for (const loc of locs) {
  const url = new URL(loc);
  check(url.origin === origin, `${loc}: sitemap origin mismatch`);
  check(Boolean(resolveLocal(url.pathname)), `${loc}: missing exported page`);
}

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const relative = `/${path.relative(out, file).split(path.sep).join('/')}`;
  if (relative === '/404.html' || relative === '/_not-found.html') continue;
  const pageUrl = `${origin}${relative.replace(/\/index\.html$/, '/').replace(/\.html$/, '')}`;
  if (/http-equiv=["']refresh["']/i.test(html)) continue;

  const canonicals = [...html.matchAll(/<link[^>]*rel=["']canonical["'][^>]*>/gi)].map((m) => attr(m[0], 'href'));
  check(canonicals.length === 1, `${relative}: expected one canonical, got ${canonicals.length}`);
  if (canonicals.length === 1) {
    const canonical = new URL(canonicals[0], pageUrl).toString().replace(/\/$/, '');
    check(canonical === pageUrl.replace(/\/$/, ''), `${relative}: canonical points elsewhere: ${canonical}`);
    const owners = canonicalOwners.get(canonical) ?? [];
    owners.push(relative);
    canonicalOwners.set(canonical, owners);
  }

  const alt = [...html.matchAll(/<link[^>]*rel=["']alternate["'][^>]*>/gi)]
    .map((m) => [attr(m[0], 'hreflang'), attr(m[0], 'href')])
    .filter(([lang]) => lang);
  for (const lang of ['en', 'zh', 'x-default']) {
    const matches = alt.filter(([value]) => value.toLowerCase() === lang);
    check(matches.length === 1, `${relative}: expected one ${lang} hreflang, got ${matches.length}`);
  }
  for (const [, href] of alt) {
    if (!href) continue;
    const target = new URL(href, pageUrl);
    check(target.origin === origin, `${relative}: hreflang off-site: ${href}`);
  }

  for (const match of html.matchAll(/(?<![\w-])(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    const value = match[1].trim();
    if (!value || /^(#|mailto:|tel:|javascript:|data:)/i.test(value) || value.startsWith('/cdn-cgi/')) continue;
    const resolved = new URL(value, pageUrl);
    if (resolved.origin !== origin) continue;
    links.add(resolved.pathname + resolved.search);
  }
}

for (const [canonical, owners] of canonicalOwners) {
  check(owners.length === 1, `${canonical}: duplicate canonical on ${owners.join(', ')}`);
}
const redirectSources = (existsSync(path.join(out, '_redirects'))
  ? readFileSync(path.join(out, '_redirects'), 'utf8')
  : ''
)
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => line.split(/\s+/)[0]);
const redirected = (link) =>
  redirectSources.some((source) => source === link || (source.endsWith('/*') && link.startsWith(source.slice(0, -1))));
for (const link of links) {
  check(Boolean(resolveLocal(link)) || redirected(link), `internal link has no exported target: ${link}`);
}

const registryDir = path.join(out, 'r');
const registryFiles = existsSync(registryDir)
  ? readdirSync(registryDir).filter((name) => name.endsWith('.json'))
  : [];
check(registryFiles.length > 0, 'out/r/*.json is missing; did shadcn build run?');
for (const name of ['agore-tokens', 'agore-mark', 'agore-brand', 'xac-article-heroes', 'agore-header', 'agore-footer', 'agore-mermaid', 'agore-live-terminal', 'agore-shell']) {
  const file = path.join(registryDir, `${name}.json`);
  check(existsSync(file), `out/r/${name}.json is missing`);
  if (!existsSync(file)) continue;
  try {
    const item = JSON.parse(readFileSync(file, 'utf8'));
    check(item.name === name, `out/r/${name}.json: name mismatch`);
    if (name === 'agore-shell') {
      check(Array.isArray(item.registryDependencies) && item.registryDependencies.length > 0, 'agore-shell has no registryDependencies');
    } else {
      check(Array.isArray(item.files) && item.files.length > 0, `${name}: no files`);
      check(item.files.every((entry) => typeof entry.content === 'string' && entry.content.length > 0), `${name}: missing inlined content`);
    }
  } catch (error) {
    check(false, `out/r/${name}.json: invalid JSON (${error.message})`);
  }
}

const llms = existsSync(path.join(out, 'llms.txt')) ? readFileSync(path.join(out, 'llms.txt'), 'utf8') : '';
check(llms.trim().length > 0, 'llms.txt is missing or empty');
for (const link of [...llms.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1])) {
  check(/^https?:\/\//i.test(link), `llms.txt: relative link ${link}`);
}
const robots = existsSync(path.join(out, 'robots.txt')) ? readFileSync(path.join(out, 'robots.txt'), 'utf8') : '';
check(robots.includes('Sitemap:'), 'robots.txt: missing sitemap');
const redirects = existsSync(path.join(out, '_redirects')) ? readFileSync(path.join(out, '_redirects'), 'utf8') : '';
check(/^\/\s+\/en\s+302$/m.test(redirects), '_redirects: missing "/ -> /en" rule');

if (failures.length > 0) {
  console.error(`[export] ${failures.length} failure(s) across ${checks} check(s)`);
  for (const failure of failures.slice(0, 80)) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(
  `[export] ok: ${locs.length} sitemap URLs, ${htmlFiles.length} HTML pages, ` +
    `${registryFiles.length} registry JSON files, ${links.size} internal links`,
);
