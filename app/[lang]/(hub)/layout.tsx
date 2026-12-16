import { SiteHeader } from '@/components/site/site-header';
import { AgoreFooter } from '@/components/agore/agore-footer';
import { hubFooterProps } from '@/lib/footer';
import { getI18n } from '@/lib/i18n/dictionaries';
import { Providers } from '@/app/providers';

export default async function HomeLayout({ children }: { children: React.ReactNode }) {
  const { dict, locale } = await getI18n();

  return (
    <Providers>
      <div className="flex flex-1 flex-col">
        <SiteHeader dict={{ nav: dict.nav, language: dict.language, theme: dict.theme }} />
        <main className="flex-1">{children}</main>
        <AgoreFooter {...hubFooterProps(dict, locale)} />
      </div>
    </Providers>
  );
}
