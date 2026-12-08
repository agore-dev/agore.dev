import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EvalLanding } from '@/components/landing/eval';
import { SkillLanding } from '@/components/landing/skill';
import { productConfig, products, type Product } from '@/lib/product-config';
import { localePath, type Locale } from '@/lib/i18n/config';

export const dynamicParams = false;

export function generateStaticParams() {
  return products.flatMap((product) => [
    { lang: 'en', product },
    { lang: 'zh', product },
  ]);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; product: string }>;
}): Promise<Metadata> {
  const { lang, product } = await params;
  if (product !== 'skill' && product !== 'eval') return {};
  const config = productConfig[product as Product];
  const locale = lang as Locale;
  const en = localePath('en', `/${product}`);
  const zh = localePath('zh', `/${product}`);

  return {
    title: config.title[lang === 'zh' ? 'zh' : 'en'],
    description: config.description[lang === 'zh' ? 'zh' : 'en'],
    alternates: {
      canonical: `/${lang}/${product}`,
      languages: { en, zh, 'x-default': en },
    },
    openGraph: {
      type: 'website',
      title: config.title[lang === 'zh' ? 'zh' : 'en'],
      description: config.description[lang === 'zh' ? 'zh' : 'en'],
      url: `/${lang}/${product}`,
      images: [{ url: '/og.png', width: 1200, height: 630 }],
    },
  };
}

export default async function ProductLandingPage({
  params,
}: {
  params: Promise<{ lang: string; product: string }>;
}) {
  const { lang, product } = await params;
  if (product === 'skill') return <SkillLanding lang={lang} />;
  if (product === 'eval') return <EvalLanding lang={lang} />;
  notFound();
}
