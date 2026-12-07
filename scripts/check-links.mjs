#!/usr/bin/env node
/**
 * Static link checker for the three exported sites.
 *
 * For every HTML file under `out/` it checks `href` and `src` targets, and
 * for the markdown/LLM outputs (`out/` `.md`, `llms.txt`, `llms-full.txt`)
 * it checks markdown links. Internal targets are resolved with the same
 * fallbacks Cloudflare Pages uses for a Next.js static export:
 *
 *   /en/blog          -> en/blog.html
 *   /en/blog/         -> en/blog/index.html (or en/blog.html)
 *   /en/docs/x.md     -> en/docs/x.md
 *   untouched assets  -> the exact file
 *
 * External URLs, `mailto:`, `data:`, anchors and protocol-relative URLs are
 * ignored. Fragments and query strings are stripped before lookup.
 *
 * Usage:
 *   node scripts/check-links.mjs                  # all apps
 *   node scripts/check-links.mjs --app=skill      # one app
 *   node scripts/check-links.mjs --out=/path/out  # a single export directory
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const appArg = args.find((arg) => arg.startsWith('--app='));
const outArg = args.find((arg) => arg.startsWith('--out='));

const apps = [
  { label: 'www', out: path.join(root, 'apps/www/out') },
  { label: 'skill', out: path.join(root, 'apps/skill/out') },
  { label: 'eval', out: path.join(root, 'apps/eval/out') },
];

async function exists(target) {
  try {
    const info = await stat(target);
    return info.isFile();
  } catch {
    return false;
  }
}

async function walk(dir, base = dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(abs, base, files);
    else if (entry.isFile()) files.push(path.relative(base, abs));
  }
  return files.sort();
}

const IGNORED = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|$)/i;

function normalize(raw) {
  let target = raw
    .replaceAll('&amp;', '&')
    .replaceAll('&#38;', '&')
    .trim();
  if (IGNORED.test(target)) return null;
  target = target.split('#')[0].split('?')[0];
  if (target.length === 0) return null;
  try {
    return decodeURIComponent(target);
  } catch {
    return target;
  }
}

/** Files that can satisfy a URL path inside a static export directory. */
function candidatesFor(urlPath, fromFile, out) {
  const base = urlPath.startsWith('/')
    ? path.join(out, urlPath)
    : path.resolve(path.dirname(fromFile), urlPath);
  const list = [base];

  // A markdown link that points at its source `.mdx` sibling.
  if (base.endsWith('.mdx')) list.push(base.replace(/\.mdx$/, '.md'));

  const noSlash = base.endsWith('/') ? base.slice(0, -1) : base;
  list.push(`${noSlash}.html`, path.join(noSlash, 'index.html'));

  if (!base.endsWith('/')) list.push(`${base}/index.html`);
  return list;
}

async function resolve(urlPath, fromFile, out) {
  for (const candidate of candidatesFor(urlPath, fromFile, out)) {
    if (await exists(candidate)) return true;
  }
  return false;
}

function htmlTargets(text) {
  const targets = [];
  const re = /(?<![-\w])(?:href|src)\s*=\s*"([^"]*)"/gi;
  let match;
  while ((match = re.exec(text)) !== null) targets.push(match[1]);
  return targets;
}

function markdownTargets(text) {
  const targets = [];
  // Links that appear inside inline code are examples, not links.
  text = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  // [label](target "title")
  const re = /\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/g;
  let match;
  while ((match = re.exec(text)) !== null) targets.push(match[1]);
  // HTML anchors inside markdown
  const htmlRe = /(?<![-\w])(?:href|src)\s*=\s*"([^"]*)"/gi;
  while ((match = htmlRe.exec(text)) !== null) targets.push(match[1]);
  return targets;
}

async function checkApp(app) {
  const checked = new Set();
  const broken = [];
  let skippedSourceLinks = 0;
  const files = await walk(app.out);

  for (const rel of files) {
    const ext = path.extname(rel);
    if (!['.html', '.md', '.txt'].includes(ext)) continue;
    // Next's static export also writes RSC flight payloads as .txt files; only
    // the LLM endpoints are actual text documents.
    if (ext === '.txt' && !/(?:^|\/)llms(?:-full)?\.txt$/.test(rel)) continue;
    const abs = path.join(app.out, rel);
    const text = await readFile(abs, 'utf8');
    const targets = ext === '.html' ? htmlTargets(text) : markdownTargets(text);

    for (const raw of targets) {
      const target = normalize(raw);
      if (target === null) continue;
      // Fumadocs keeps source-relative `.mdx` links in the processed markdown;
      // the HTML renderer resolves them, the `.md` copy cannot. Tracked, not
      // treated as a broken served URL.
      if (ext !== '.html' && target.endsWith('.mdx') && !target.startsWith('/')) {
        skippedSourceLinks += 1;
        continue;
      }
      const key = `${rel} -> ${target}`;
      if (checked.has(key)) continue;
      checked.add(key);
      if (!(await resolve(target, abs, app.out))) {
        broken.push({ from: rel, target });
      }
    }
  }

  return { app: app.label, checked: checked.size, broken, skippedSourceLinks };
}

const selected = apps.filter((app) => {
  if (outArg) return false;
  return !appArg || app.label === appArg.slice('--app='.length);
});

if (outArg) {
  const out = path.resolve(outArg.slice('--out='.length));
  selected.push({ label: path.basename(path.dirname(out)) || out, out });
}

if (selected.length === 0) {
  console.error('check-links: no app matched');
  process.exit(1);
}

let failed = false;
for (const app of selected) {
  if (!(await exists(path.join(app.out, 'index.html'))) && !(await exists(path.join(app.out, '_not-found.html')))) {
    console.error(`check-links: ${app.label}: ${app.out} is not a static export`);
    failed = true;
    continue;
  }
  const result = await checkApp(app);
  console.log(
    `check-links ${result.app}: ${result.checked} links checked, ${result.broken.length} broken` +
      (result.skippedSourceLinks > 0
        ? `, ${result.skippedSourceLinks} source-relative .mdx link(s) skipped in markdown`
        : ''),
  );
  const grouped = new Map();
  for (const item of result.broken) {
    if (!grouped.has(item.target)) grouped.set(item.target, []);
    grouped.get(item.target).push(item.from);
  }
  for (const [target, from] of grouped) {
    const shown = from.slice(0, 3).join(', ') + (from.length > 3 ? ` (+${from.length - 3} files)` : '');
    console.log(`  BROKEN ${target}  (in ${shown})`);
  }
  if (result.broken.length > 0) failed = true;
}

process.exit(failed ? 1 : 0);
