import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The public registry is the single source of truth for Agore's shared UI.
 *
 * Two manifests live side by side:
 *
 * - `registry/v1/registry.json` is frozen. Its item list, file paths and file
 *   contents must not change; `scripts/registry-validate.mjs` verifies the
 *   checksums in `registry/v1/files.sha256` on every build.
 * - `registry/registry.json` is the current manifest (v2 today) and is also
 *   the mutable `/r/` channel.
 *
 * This module only adapts the manifests into the JSON shape shadcn expects:
 * it inlines each source file and rewrites absolute dependency URLs to the
 * requested immutable channel.
 */

export interface RegistryFile {
  path: string;
  type: string;
  content?: string;
  target?: string;
}

export interface RegistryItem {
  $schema?: string;
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files?: RegistryFile[];
  cssVars?: Record<string, Record<string, string>>;
  css?: Record<string, unknown>;
  docs?: string;
  meta?: Record<string, unknown>;
}

interface RegistryManifest {
  $schema?: string;
  name: string;
  homepage?: string;
  items: RegistryItem[];
}

export type RegistryVersion = 'v1' | 'v2';

const registryRoot = join(process.cwd(), 'registry');

function readManifest(path: string): RegistryManifest {
  return JSON.parse(readFileSync(join(process.cwd(), path), 'utf8')) as RegistryManifest;
}

const manifests: Record<RegistryVersion, RegistryManifest> = {
  v1: readManifest('registry/v1/registry.json'),
  v2: readManifest('registry/registry.json'),
};

/** The mutable channel and bare `/r/*.json` always follow the newest version. */
export const latestRegistryVersion: RegistryVersion = 'v2';

const productionOrigin = 'https://agore.dev';

/** The origin used inside absolute `registryDependencies` URLs. */
export const registryOrigin = (
  process.env.AGORE_REGISTRY_ORIGIN ?? productionOrigin
).replace(/\/$/, '');

function rebaseDependency(dependency: string): string {
  if (!dependency.startsWith(`${productionOrigin}/`)) return dependency;
  return `${registryOrigin}${dependency.slice(productionOrigin.length)}`;
}

/** Rewrite `/r/<name>.json` dependencies to an immutable channel. */
export function withRegistryVersion<T extends { registryDependencies?: string[] }>(
  item: T,
  version: string,
): T {
  const unversionedPrefix = `${registryOrigin}/r/`;
  const versionedPrefix = `${registryOrigin}/r/${version}/`;
  return {
    ...item,
    registryDependencies: item.registryDependencies?.map((dependency) =>
      dependency.startsWith(unversionedPrefix)
        ? `${versionedPrefix}${dependency.slice(unversionedPrefix.length)}`
        : dependency,
    ),
  };
}

function materialize(item: RegistryItem): RegistryItem {
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    ...item,
    registryDependencies: item.registryDependencies?.map(rebaseDependency),
    files: item.files?.map((file) => ({
      ...file,
      content: readFileSync(join(process.cwd(), file.path), 'utf8'),
    })),
  };
}

function manifestFor(version?: RegistryVersion): RegistryManifest {
  return manifests[version ?? latestRegistryVersion];
}

/** Item names for the newest channel. */
export const registryItemNames = manifests[latestRegistryVersion].items.map((item) => item.name);

export function registryItemNamesFor(version: RegistryVersion): string[] {
  return manifests[version].items.map((item) => item.name);
}

export function getRegistryItem(
  name: string,
  version?: RegistryVersion,
): RegistryItem | undefined {
  const item = manifestFor(version).items.find((candidate) => candidate.name === name);
  return item ? materialize(item) : undefined;
}

export function getRegistryIndex(version?: RegistryVersion) {
  const manifest = manifestFor(version);
  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: manifest.name,
    homepage: manifest.homepage,
    items: manifest.items.map((item) => {
      const rebased = {
        name: item.name,
        type: item.type,
        title: item.title,
        description: item.description,
        dependencies: item.dependencies,
        registryDependencies: item.registryDependencies?.map(rebaseDependency),
      };
      return version ? withRegistryVersion(rebased, version) : rebased;
    }),
  };
}
