import type { Metadata } from 'next';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { i18nProvider } from 'fumadocs-ui/i18n';
import { translations } from '@/lib/layout.shared';
import { isProduct, productConfig } from '@/lib/product-config';

export function generateStaticParams() {
  return [
    { lang: 'en', product: 'skill' },
    { lang: 'en', product: 'eval' },
    { lang: 'zh', product: 'skill' },
    { lang: 'zh', product: 'eval' },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; product: string }>;
}): Promise<Metadata> {
  const { lang, product } = await params;
  if (!isProduct(product)) return {};
  return {
    title: {
      default: productConfig[product].name,
      template: `%s — ${productConfig[product].name}`,
    },
  };
}

export default async function ProductLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string; product: string }>;
  children: React.ReactNode;
}) {
  const { lang, product } = await params;

  return (
    <RootProvider
      i18n={i18nProvider(translations, lang)}
      search={{ options: { type: 'static', api: `/${lang}/${product}/api/search.json` } }}
    >
      {children}
    </RootProvider>
  );
}
