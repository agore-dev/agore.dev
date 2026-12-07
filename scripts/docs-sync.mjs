#!/usr/bin/env node
/**
 * Materialize documentation content from the product repositories into each
 * docs app before a build.
 *
 * Sources (in order):
 *   1. `AGORE_SKILL_DIR` / `AGORE_EVAL_DIR` — a local checkout of the product
 *      repository (the repository root, not the `docs/` folder).
 *   2. `vendor/agore-skill` / `vendor/agore-eval` — the git submodules.
 *
 * The script is a deterministic mirror:
 *   - files are compared by SHA-256, so a second run prints "no changes";
 *   - files removed from the source are removed from the destination;
 *   - only the managed paths below are touched, never hand-written app files.
 *
 * Managed paths:
 *   apps/skill/content            <- <skill>/docs/content
 *   apps/skill/public/demos       <- <skill>/docs/public/demos
 *   apps/eval/content             <- <eval>/docs/content
 *   apps/eval/public/docs         <- <eval>/docs/public/docs
 *   apps/eval/public/demo.gif     <- <eval>/docs/public/demo.gif
 *
 * Usage:
 *   node scripts/docs-sync.mjs                 # sync every app
 *   node scripts/docs-sync.mjs --app=skill     # sync one app
 *   node scripts/docs-sync.mjs --check         # no writes, exit 1 on drift
 */
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

const apps = {
  skill: {
    label: 'skill',
    env: 'AGORE_SKILL_DIR',
    vendor: path.join(root, 'vendor/agore-skill'),
    out: path.join(root, 'apps/skill'),
    assets: [{ from: 'public/demos', to: 'public/demos' }],
  },
  eval: {
    label: 'eval',
    env: 'AGORE_EVAL_DIR',
    vendor: path.join(root, 'vendor/agore-eval'),
    out: path.join(root, 'apps/eval'),
    assets: [
      { from: 'public/docs', to: 'public/docs' },
      { from: 'public/demo.gif', to: 'public/demo.gif' },
    ],
  },
};

const args = process.argv.slice(2);
const check = args.includes('--check');
const appArg = args.find((arg) => arg.startsWith('--app='));
const only = appArg?.slice('--app='.length);

function fail(message) {
  console.error(`docs:sync: ${message}`);
  process.exit(1);
}

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

/** Locate the docs site folder inside the product repository. */
async function siteDir(app) {
  const base = process.env[app.env] ? path.resolve(process.env[app.env]) : app.vendor;
  if (!(await exists(base))) {
    fail(
      `${app.label} source not found at ${base}\n` +
        `  run \`git submodule update --init --recursive\` or set ${app.env}=/path/to/${app.label} repository`,
    );
  }
  const docs = path.join(base, 'docs');
  // Both layouts exist: <repo>/docs/content and <repo>/content.
  return (await exists(path.join(docs, 'content'))) ? docs : base;
}

async function walk(dir, base = dir, files = []) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return files;
  }
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(abs, base, files);
    else if (entry.isFile()) files.push(path.relative(base, abs));
  }
  return files.sort();
}

async function hash(file) {
  return createHash('sha256').update(await readFile(file)).digest('hex');
}

const stats = { updated: [], removed: [], same: 0, files: 0 };

async function mirrorFile(source, destination) {
  stats.files += 1;
  const sourceHash = await hash(source);
  const destinationHash = await exists(destination).then((ok) => (ok ? hash(destination) : null));
  if (sourceHash === destinationHash) {
    stats.same += 1;
    return;
  }
  stats.updated.push(path.relative(root, destination));
  if (!check) {
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(source, destination);
  }
}

async function mirrorDirectory(source, destination) {
  const sourceFiles = await walk(source);
  const expected = new Set();
  for (const rel of sourceFiles) {
    expected.add(path.join(destination, rel));
    await mirrorFile(path.join(source, rel), path.join(destination, rel));
  }
  for (const rel of await walk(destination)) {
    const abs = path.join(destination, rel);
    if (expected.has(abs)) continue;
    stats.removed.push(path.relative(root, abs));
    if (!check) await rm(abs, { force: true });
  }
}

async function syncApp(app) {
  const site = await siteDir(app);
  const contentSource = path.join(site, 'content');
  if (!(await exists(contentSource))) {
    fail(`${app.label}: ${contentSource} does not exist`);
  }
  await mirrorDirectory(contentSource, path.join(app.out, 'content'));

  for (const asset of app.assets) {
    const source = path.join(site, asset.from);
    const destination = path.join(app.out, asset.to);
    if (!(await exists(source))) {
      fail(`${app.label}: missing asset path ${source}`);
    }
    const entries = await readdir(source, { withFileTypes: true }).catch(() => null);
    if (entries === null) {
      // A single file (e.g. public/demo.gif).
      await mirrorFile(source, destination);
    } else {
      await mirrorDirectory(source, destination);
    }
  }
}

const selected = Object.values(apps).filter((app) => !only || app.label === only);
if (selected.length === 0) fail(`unknown --app=${only} (expected skill or eval)`);

for (const app of selected) await syncApp(app);

const changed = stats.updated.length + stats.removed.length;
if (changed === 0) {
  console.log(`docs:sync: no changes (${stats.files} files up to date)`);
} else if (check) {
  for (const file of stats.updated) console.log(`  differs: ${file}`);
  for (const file of stats.removed) console.log(`  extra:   ${file}`);
  fail(`${changed} file(s) out of sync (run \`pnpm docs:sync\`)`);
} else {
  for (const file of stats.updated) console.log(`  updated: ${file}`);
  for (const file of stats.removed) console.log(`  removed: ${file}`);
  console.log(`docs:sync: ${stats.updated.length} updated, ${stats.removed.length} removed`);
}
