import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { isProduct } from '@/lib/product-config';

export default async function ProductHomeLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string; product: string }>;
  children: React.ReactNode;
}) {
  const { lang, product } = await params;
  const theme = isProduct(product) ? product : 'skill';

  return (
    <div className={`theme-${theme} flex flex-1 flex-col`}>
      <HomeLayout {...baseOptions(lang, theme)}>{children}</HomeLayout>
    </div>
  );
}
