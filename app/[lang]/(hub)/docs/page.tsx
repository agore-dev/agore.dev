import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, FlaskConical, Package } from 'lucide-react';
import { isLocale } from '@/lib/i18n/config';
import { productConfig, products } from '@/lib/product-config';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === 'zh';
  const title = zh ? '文档' : 'Documentation';
  const description = zh
    ? 'agore-skill 与 agore-eval 的完整文档入口：每个产品都提供用户文档与贡献者文档。'
    : 'The complete documentation for agore-skill and agore-eval: user docs and contributor docs for each product.';

  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}/docs`,
      languages: {
        en: '/en/docs',
        zh: '/zh/docs',
        'x-default': '/en/docs',
      },
    },
  };
}

const icons = { skill: Package, eval: FlaskConical };

export default async function DocsIndexPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const zh = lang === 'zh';

  return (
    <div className="container-page py-16 md:py-24">
      <div className="max-w-2xl">
        <p className="eyebrow">{zh ? '文档' : 'Documentation'}</p>
        <h1 className="h2-display mt-4">{zh ? '选择一个项目' : 'Choose a project'}</h1>
        <p className="lede mt-5">
          {zh
            ? '两个项目各自维护一套用户文档与贡献者文档。选择下面的项目进入它的文档站点。'
            : 'Each project keeps its own user and contributor documentation. Pick a project below to open its docs.'}
        </p>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {products.map((product) => {
          const config = productConfig[product];
          const Icon = icons[product];
          const accent =
            product === 'skill'
              ? 'border-brand-mint/30 bg-brand-mint/10 text-[#0b6b4b] dark:text-brand-mint'
              : 'border-brand-periwinkle/30 bg-brand-periwinkle/10 text-[#5146b8] dark:text-[#b6b9ff]';

          return (
            <Link
              key={product}
              href={`https://${product}.agore.dev/${lang}/docs`}
              className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-foreground/20 md:p-7"
            >
              <span className={`flex size-11 items-center justify-center rounded-xl border ${accent}`}>
                <Icon className="size-5" />
              </span>
              <h2 className="mt-5 text-lg font-semibold tracking-tight">{config.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {config.description[zh ? 'zh' : 'en']}
              </p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary">
                {zh ? '阅读文档' : 'Read the docs'}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
