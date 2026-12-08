import { createFromSource } from 'fumadocs-core/search/server';
import { getDocsSource } from '@/lib/sources';
import { isProduct } from '@/lib/product-config';
import { locales } from '@/lib/i18n/config';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) =>
    (['skill', 'eval'] as const).map((product) => ({ lang, product })),
  );
}

/**
 * Static search shard for one product and one language.
 *
 * A single combined index was ~10 MB, so every page downloaded both products
 * and both languages. This route exports only the pages of the current
 * `/{lang}/{product}/docs` tree (59–65 pages, a few hundred KB gzipped), and
 * the product layout points the search client at this exact URL.
 *
 * `_i18n` is cleared deliberately: the shard holds one locale, so the export
 * is a plain advanced index instead of a multi-locale blob. The client loads
 * it as a unified database and needs no locale filter.
 */
function localeLoader(source: ReturnType<typeof getDocsSource>, locale: string) {
  const pages = source.getPages(locale);
  return {
    ...source,
    _i18n: undefined,
    getPages: () => pages,
    getPageTree: () => ({
      type: 'root' as const,
      name: '',
      children: pages.map((page) => ({
        type: 'page' as const,
        name: page.data.title,
        url: page.url,
        description: page.data.description,
      })),
    }),
  } as unknown as ReturnType<typeof getDocsSource>;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; product: string }> },
) {
  const { lang, product } = await params;
  if (!isProduct(product)) return new Response(null, { status: 404 });

  const search = createFromSource(localeLoader(getDocsSource(product), lang));
  return search.staticGET();
}
