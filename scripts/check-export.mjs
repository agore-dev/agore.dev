#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Local static-export assertions.
 *
 *   pnpm build
 *   node scripts/check-export.mjs
 *
 * This is the "out/ full check" used before merging: it verifies the artifact
 * shape, the registry channels, the immutable token hash, the root LLM/robots
 * files and every internal anchor in the exported HTML. It makes no network
 * request, so it can run on a branch before anything is deployed.
 */

const root = process.cwd();
const out = join(root, 'out');
const failures = [];
let checks = 0;

function check(condition, message) {
  checks += 1;
  if (!condition) failures.push(message);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function walk(directory) {
  const entries = [];
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) entries.push(...walk(path));
    else entries.push(path);
  }
  return entries;
}

check(existsSync(out), 'out/ is missing; run pnpm build first');
if (!existsSync(out)) {
  console.error(`[export] ${failures[0]}`);
  process.exit(1);
}

const files = walk(out);
const html = files.filter((path) => path.endsWith('.html'));
const sitemapPath = join(out, 'sitemap.xml');
const sitemap = existsSync(sitemapPath) ? readFileSync(sitemapPath, 'utf8') : '';
const locs = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1]);

check(locs.length === 8, `sitemap.xml: expected 8 URLs, got ${locs.length}`);
check(html.length === 10, `HTML pages: expected 10, got ${html.length}`);

const llmsPath = join(out, 'llms.txt');
const llms = existsSync(llmsPath) ? readFileSync(llmsPath, 'utf8') : '';
check(llms.length > 0, 'llms.txt is missing or empty');
check(
  llms.split('\n').filter((line) => line.includes('— English docs')).length === 2,
  'llms.txt: expected exactly two "English docs" links',
);
check(
  !llms.split('\n').some((line) => /— English\]\(/.test(line)),
  'llms.txt: duplicate generic "English" link is back',
);

const robotsPath = join(out, 'robots.txt');
const robots = existsSync(robotsPath) ? readFileSync(robotsPath, 'utf8') : '';
check(robots.includes('Sitemap: https://agore.dev/sitemap.xml'), 'robots.txt: missing sitemap');

const redirectsPath = join(out, '_redirects');
const redirects = existsSync(redirectsPath) ? readFileSync(redirectsPath, 'utf8') : '';
check(/^\/\s+\/en\s+302$/m.test(redirects), '_redirects: missing "/ -> /en" rule');

const v1 = existsSync(join(out, 'r/v1')) ? readdirSync(join(out, 'r/v1')) : [];
const v2 = existsSync(join(out, 'r/v2')) ? readdirSync(join(out, 'r/v2')) : [];
check(v1.length === 5, `r/v1: expected 5 JSON files, got ${v1.length}`);
check(v2.length === 9, `r/v2: expected 8 items + registry.json, got ${v2.length}`);

const v2Names = [
  'agore-button',
  'agore-diagram-renderer',
  'agore-footer',
  'agore-header',
  'agore-input',
  'agore-mark',
  'agore-status-card',
  'agore-tokens',
];
for (const name of v2Names) {
  const path = join(out, 'r/v2', `${name}.json`);
  check(existsSync(path), `r/v2/${name}.json is missing`);
  if (!existsSync(path)) continue;
  const item = readJson(path);
  check(item.name === name, `r/v2/${name}.json: name mismatch`);
  if (name !== 'agore-tokens') {
    check(Array.isArray(item.files) && item.files.length > 0, `r/v2/${name}.json: no files`);
    for (const file of item.files ?? []) {
      check(typeof file.content === 'string' && file.content.length > 0, `r/v2/${name}.json: ${file.path} has no content`);
      check(typeof file.target === 'string' && file.target.length > 0, `r/v2/${name}.json: ${file.path} has no target`);
    }
  }
}
const v2Index = join(out, 'r/v2/registry.json');
check(existsSync(v2Index), 'r/v2/registry.json is missing');
if (existsSync(v2Index)) {
  check(readJson(v2Index).items?.length === 8, 'r/v2/registry.json: expected 8 items');
}

const tokenCssPath = join(out, 'tokens/v2.css');
const tokenManifestPath = join(out, 'tokens/v2.json');
check(existsSync(tokenCssPath), 'tokens/v2.css is missing');
check(existsSync(tokenManifestPath), 'tokens/v2.json is missing');
if (existsSync(tokenCssPath) && existsSync(tokenManifestPath)) {
  const css = readFileSync(tokenCssPath, 'utf8');
  const manifest = readJson(tokenManifestPath);
  const digest = sha256(css);
  check(digest === manifest.sha256, `tokens/v2.css: sha256 ${digest} != manifest ${manifest.sha256}`);
  check(css.includes('--agore-mint'), 'tokens/v2.css: missing --agore-mint');
  check(css.includes('--background'), 'tokens/v2.css: missing core tokens');
  const immutablePath = join(out, manifest.immutable.replace(/^\//, ''));
  check(existsSync(immutablePath), `tokens: immutable file ${manifest.immutable} is missing`);
  if (existsSync(immutablePath)) {
    check(sha256(readFileSync(immutablePath, 'utf8')) === digest, 'tokens: immutable file hash mismatch');
  }
}

const internalLinks = new Set();
for (const file of html) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)) {
    const href = match[1].replace(/&amp;/g, '&');
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const path = href.split('#')[0].split('?')[0];
    if (!path || path === '/' || path.startsWith('/_next') || path.startsWith('/cdn-cgi')) continue;
    internalLinks.add(path);
  }
}

let missingLinks = 0;
for (const link of internalLinks) {
  let decoded = link;
  try {
    decoded = decodeURIComponent(link);
  } catch {
    // Keep the raw path; it is still a useful existence check.
  }
  const relative = decoded.replace(/^\//, '');
  const candidates = [
    join(out, relative),
    join(out, `${relative}.html`),
    join(out, relative, 'index.html'),
    join(out, `${relative}.json`),
  ];
  if (!candidates.some((candidate) => existsSync(candidate))) {
    missingLinks += 1;
    failures.push(`internal link has no exported target: ${link}`);
  }
}

if (failures.length > 0) {
  console.error(`[export] ${failures.length} failure(s) across ${checks} check(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(
  `[export] ok: ${locs.length} sitemap URLs, ${html.length} HTML pages, ` +
    `${v2.length} v2 JSON files, ${internalLinks.size} internal links`,
);
