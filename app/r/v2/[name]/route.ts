import { getRegistryItem, registryItemNamesFor, withRegistryVersion } from '@/lib/registry';

export const dynamic = 'force-static';
export const dynamicParams = false;

/** Immutable channel: `/r/v2/<name>.json`. */
const VERSION = 'v2';

export function generateStaticParams() {
  return registryItemNamesFor(VERSION).map((name) => ({ name: `${name}.json` }));
}

export function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  return params.then(({ name }) => {
    const item = getRegistryItem(name.replace(/\.json$/, ''), VERSION);
    if (!item) return new Response('Not found', { status: 404 });
    return new Response(JSON.stringify(withRegistryVersion(item, VERSION), null, 2), {
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  });
}
