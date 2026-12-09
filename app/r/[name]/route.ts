import { getRegistryItem, registryItemNames } from '@/lib/registry';

export const dynamic = 'force-static';
export const dynamicParams = false;

/**
 * Items are served as `/r/<name>.json`, the URL shape shadcn expects.
 * The dynamic segment itself carries the `.json` suffix so the static export
 * writes a real `out/r/<name>.json` file without a postbuild copy step.
 */
export function generateStaticParams() {
  return registryItemNames.map((name) => ({ name: `${name}.json` }));
}

export function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  return params.then(({ name }) => {
    const item = getRegistryItem(name.replace(/\.json$/, ''));
    if (!item) return new Response('Not found', { status: 404 });
    return new Response(JSON.stringify(item, null, 2), {
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  });
}
