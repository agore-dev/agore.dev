import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The public registry is the single source of truth for Agore's shared UI.
 *
 * `registry/registry.json` is the shadcn-native manifest (it can also be fed
 * to `shadcn build`); this module is only the static-export adapter that
 * inlines each file's source into the item JSON and lets a spike point the
 * absolute `registryDependencies` URL at a local server.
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

const registryRoot = join(process.cwd(), 'registry');
const manifest = JSON.parse(
  readFileSync(join(registryRoot, 'registry.json'), 'utf8'),
) as RegistryManifest;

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

export const registryItemNames = manifest.items.map((item) => item.name);

export function getRegistryItem(name: string): RegistryItem | undefined {
  const item = manifest.items.find((candidate) => candidate.name === name);
  return item ? materialize(item) : undefined;
}

export function getRegistryIndex(version?: string) {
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
