import { docsLlms, getDocsSource } from '@/lib/sources';
import { isProduct, products } from '@/lib/product-config';

export const dynamic = 'force-static';
export const dynamicParams = false;

/** One parameter entry per page: `/{lang}/{product}/docs/....md`. */
export function generateStaticParams() {
  return products.flatMap((product) =>
    getDocsSource(product).getPages().flatMap((page) => {
      const parts = page.url.split('/').filter(Boolean);
      parts[parts.length - 1] = `${parts[parts.length - 1]}.md`;
      return [{ path: parts }];
    }),
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const [locale, product, ...rest] = path;
  if (!isProduct(product)) return new Response(null, { status: 404 });

  // `rest` is `docs/.../page.md`; strip the extension and the `docs` prefix.
  const relative = rest.join('/').replace(/\.md$/, '');
  const withoutDocs = relative === 'docs' ? '' : relative.replace(/^docs\//, '');
  const slug = withoutDocs ? withoutDocs.split('/') : [];

  const source = getDocsSource(product);
  const page = source.getPage(slug, locale);
  if (!page) return new Response(null, { status: 404 });

  return new Response(await docsLlms[product].page(page), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
