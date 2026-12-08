import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import { isProduct } from '@/lib/product-config';
import { getDocsSource } from '@/lib/sources';

export default async function ProductDocsLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string; product: string }>;
  children: React.ReactNode;
}) {
  const { lang, product } = await params;
  if (!isProduct(product)) return children;
  const source = getDocsSource(product);
  const base = `/${lang}/${product}`;
  const zh = lang === 'zh';

  return (
    <div className={`theme-${product} flex min-h-screen flex-col`}>
      <DocsLayout
        tree={source.getPageTree(lang)}
        tabs={[
          {
            title: zh ? '用户文档' : 'User guide',
            description: zh
              ? product === 'skill'
                ? '安装、配置与发布 Skill'
                : '安装、配置与运行评测'
              : product === 'skill'
                ? 'Install, configure and release skills'
                : 'Install, configure, and run evaluations',
            url: `${base}/docs/user`,
          },
          {
            title: zh ? '贡献者文档' : 'Contributor guide',
            description: zh ? '从源码开发、扩展与发布' : 'Develop, extend, and release from source',
            url: `${base}/docs/contributor`,
          },
        ]}
        sidebar={{ collapsible: false }}
        {...baseOptions(lang, product, { links: false })}
      >
        {children}
      </DocsLayout>
    </div>
  );
}
