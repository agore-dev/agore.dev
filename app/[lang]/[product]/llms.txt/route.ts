import { getDocsSource } from '@/lib/sources';
import { productConfig, products, type Product } from '@/lib/product-config';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return products.flatMap((product) => [
    { lang: 'en', product },
    { lang: 'zh', product },
  ]);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; product: string }> },
) {
  const { lang, product } = await params;
  const config = productConfig[product as Product];
  const source = getDocsSource(product as Product);

  const lines = source
    .getPages(lang)
    .sort((a, b) => a.url.localeCompare(b.url))
    .map((page) => `- [${page.data.title}](${page.url}.md)`);

  const heading = lang === 'zh' ? `${config.name} 文档（中文）` : `${config.name} documentation (English)`;
  const body = `# ${heading}\n\n${lines.join('\n')}\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
