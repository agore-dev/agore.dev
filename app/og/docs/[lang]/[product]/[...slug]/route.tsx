import { notFound } from 'next/navigation';
import { generateOGImage } from 'fumadocs-ui/og';
import { getDocsSource } from '@/lib/sources';
import { isProduct, productConfig, products } from '@/lib/product-config';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return products.flatMap((product) =>
    getDocsSource(product).getPages().map((page) => ({
      lang: page.locale ?? 'en',
      product,
      slug: [...page.slugs, 'image.png'],
    })),
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; product: string; slug: string[] }> },
) {
  const { lang, product, slug } = await params;
  if (!isProduct(product)) notFound();
  const page = getDocsSource(product).getPage(slug.slice(0, -1), lang);
  if (!page) notFound();

  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
    site: productConfig[product].name,
  });
}
