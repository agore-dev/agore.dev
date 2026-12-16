import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { z } from 'zod';

/**
 * Registry publication gate.
 *
 * 1. Validate both manifests against the shadcn item shape.
 * 2. Verify every source path exists and every v2 file declares a target.
 * 3. Reject core token overrides and hard-coded colours in v2 components.
 * 4. Verify the frozen v1 checksums.
 * 5. Run `shadcn build` and compare the inlined content with the sources, so a
 *    hand-edited manifest cannot disagree with what the site publishes.
 */

const root = process.cwd();
const update = process.argv.includes('--update');

const itemType = z.enum([
  'registry:ui',
  'registry:component',
  'registry:lib',
  'registry:hook',
  'registry:block',
  'registry:file',
  'registry:page',
  'registry:style',
  'registry:theme',
  'registry:example',
  'registry:item',
  'registry:base',
  'registry:font',
  'registry:internal',
]);

const fileSchema = z.object({
  path: z.string().min(1),
  type: z.string().min(1),
  target: z.string().min(1).optional(),
  content: z.string().optional(),
});

const itemSchema = z.object({
  name: z.string().min(1),
  type: itemType,
  title: z.string().optional(),
  description: z.string().optional(),
  dependencies: z.array(z.string()).optional(),
  devDependencies: z.array(z.string()).optional(),
  registryDependencies: z.array(z.string()).optional(),
  files: z.array(fileSchema).optional(),
  cssVars: z.record(z.string(), z.record(z.string(), z.string())).optional(),
  css: z.record(z.string(), z.unknown()).optional(),
  docs: z.string().optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
});

const manifestSchema = z.object({
  $schema: z.string().optional(),
  name: z.string().min(1),
  homepage: z.string().url().optional(),
  items: z.array(itemSchema).min(1),
});

const CORE_TOKENS = new Set([
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'border',
  'input',
  'ring',
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
  'radius',
]);

const errors = [];
const fail = (message) => errors.push(message);

function readJson(path) {
  return JSON.parse(readFileSync(join(root, path), 'utf8'));
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function validateManifest(path, { frozen = false } = {}) {
  const parsed = manifestSchema.safeParse(readJson(path));
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      fail(`${path}: ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    }
    return null;
  }

  const manifest = parsed.data;
  const names = new Set();
  for (const item of manifest.items) {
    if (names.has(item.name)) fail(`${path}: duplicate item name "${item.name}"`);
    names.add(item.name);

    for (const file of item.files ?? []) {
      const absolute = join(root, file.path);
      if (!existsSync(absolute)) {
        fail(`${item.name}: missing source file ${file.path}`);
        continue;
      }
      if (!frozen && !file.target) {
        fail(`${item.name}: v2 file ${file.path} needs an explicit target`);
      }
    }

    if (!frozen) {
      for (const group of Object.values(item.cssVars ?? {})) {
        for (const token of Object.keys(group)) {
          if (CORE_TOKENS.has(token)) {
            fail(`${item.name}: core token --${token} is owned by the consumer and must not be published`);
          }
          if (!token.startsWith('agore-')) {
            fail(`${item.name}: published token --${token} is outside the --agore-* namespace`);
          }
        }
      }
    }

    for (const dependency of item.registryDependencies ?? []) {
      if (!dependency.startsWith('https://agore.dev/r/')) {
        fail(`${item.name}: registry dependency is not an absolute agore.dev URL: ${dependency}`);
      }
    }
  }
  return manifest;
}

function validateNoHardcodedColors(path) {
  const source = readFileSync(join(root, path), 'utf8');
  const matches = source.match(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/g);
  if (matches) {
    fail(`${path}: hard-coded colour(s) ${[...new Set(matches)].join(', ')}`);
  }
}

function verifyV1Checksums() {
  const checksumPath = join(root, 'registry/v1/files.sha256');
  const lines = readFileSync(checksumPath, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const expected = new Map();
  for (const line of lines) {
    const [hash, ...rest] = line.split(/\s+/);
    expected.set(rest.join(' '), hash);
  }

  if (update) {
    const next = [...expected.keys()]
      .sort()
      .map((path) => `${sha256(readFileSync(join(root, path)))}  ${path}`)
      .join('\n');
    writeFileSync(checksumPath, `${next}\n`);
    console.log(`registry: updated ${checksumPath}`);
    return;
  }

  for (const [path, hash] of expected) {
    const actual = sha256(readFileSync(join(root, path)));
    if (actual !== hash) {
      fail(`v1 is immutable but ${path} changed (${hash} -> ${actual})`);
    }
  }
}

function verifyShadcnBuild(manifestPath, outputName) {
  const output = join(root, '.registry-build', outputName);
  rmSync(output, { recursive: true, force: true });
  mkdirSync(output, { recursive: true });

  const result = spawnSync(
    'pnpm',
    ['exec', 'shadcn', 'build', manifestPath, '-o', output],
    { cwd: root, encoding: 'utf8' },
  );
  if (result.status !== 0) {
    fail(`shadcn build failed for ${manifestPath}:\n${result.stdout}\n${result.stderr}`);
    return;
  }

  const manifest = readJson(manifestPath);
  for (const item of manifest.items) {
    const builtPath = join(output, `${item.name}.json`);
    if (!existsSync(builtPath)) {
      fail(`shadcn build did not emit ${item.name}.json`);
      continue;
    }
    const built = JSON.parse(readFileSync(builtPath, 'utf8'));
    for (const file of item.files ?? []) {
      const builtFile = (built.files ?? []).find((candidate) => candidate.path === file.path);
      if (!builtFile || builtFile.content !== readFileSync(join(root, file.path), 'utf8')) {
        fail(`${item.name}: built content for ${file.path} does not match the source`);
      }
    }
  }
}

const v1 = validateManifest('registry/v1/registry.json', { frozen: true });
const v2 = validateManifest('registry/registry.json');

// Brand mark & app icon intentionally use fixed brand colour constants so the
// logo geometry stays identical across light/dark modes and every product site.
const BRAND_COLOR_EXEMPT = new Set(['registry/agore-mark/agore-mark.tsx']);

for (const item of v2?.items ?? []) {
  for (const file of item.files ?? []) {
    if (file.path.endsWith('.tsx') && !BRAND_COLOR_EXEMPT.has(file.path)) {
      validateNoHardcodedColors(file.path);
    }
  }
}

verifyV1Checksums();

if (v1) verifyShadcnBuild('registry/v1/registry.json', 'v1');
if (v2) verifyShadcnBuild('registry/registry.json', 'v2');

if (errors.length > 0) {
  console.error(`registry: ${errors.length} problem(s)`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`registry: ok (v1 ${v1?.items.length ?? 0} items, v2 ${v2?.items.length ?? 0} items)`);
