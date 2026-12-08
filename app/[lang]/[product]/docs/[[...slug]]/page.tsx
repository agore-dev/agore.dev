import { notFound } from 'next/navigation';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { Metadata } from 'next';
import { getMDXComponents } from '@/components/mdx';
import { getPageImageUrl } from '@/lib/docs-shared';
import { getDocsSource } from '@/lib/sources';
import { isProduct, productConfig, products, type Product } from '@/lib/product-config';

export const dynamicParams = false;

export function generateStaticParams() {
  return products.flatMap((product) =>
    getDocsSource(product)
      .generateParams()
      .map((params) => ({ product, ...params })),
  );
}

export default async function ProductDocsPage({
  params,
}: {
  params: Promise<{ lang: string; product: string; slug?: string[] }>;
}) {
  const { lang, product, slug } = await params;
  if (!isProduct(product)) notFound();
  const source = getDocsSource(product as Product);
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = `${page.url}.md`;
  const config = productConfig[product];

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={`https://github.com/${config.github.user}/${config.github.repo}/blob/${config.github.branch}/docs/content/docs/${encodeURI(page.path)}`}
        />
      </div>
      <DocsBody>
        <MDX
          components={
            {
              ...getMDXComponents(
                {
                  a: createRelativeLink(source, page),
                },
                product,
              ),
              // `Card` takes its target as a prop instead of an `<a>`, so it
              // needs its own resolution to stay locale-aware.
              Card: (cardProps: React.ComponentProps<typeof defaultMdxComponents.Card>) => (
                <defaultMdxComponents.Card
                  {...cardProps}
                  href={cardProps.href ? source.resolveHref(cardProps.href, page) : cardProps.href}
                />
              ),
            } satisfies MDXComponents
          }
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; product: string; slug?: string[] }>;
}): Promise<Metadata> {
  const { lang, product, slug } = await params;
  if (!isProduct(product)) return {};
  const page = getDocsSource(product).getPage(slug, lang);
  if (!page) return {};

  const docPath = page.url.replace(/^\/(en|zh)/, '');
  const enUrl = `/en${docPath}`;
  const zhUrl = `/zh${docPath}`;

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: {
      canonical: page.url,
      languages: { en: enUrl, zh: zhUrl, 'x-default': enUrl },
    },
    openGraph: {
      images: getPageImageUrl(product, page).url,
    },
  };
}
