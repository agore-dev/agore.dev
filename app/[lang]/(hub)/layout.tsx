import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { getI18n } from '@/lib/i18n/dictionaries';
import { Providers } from '@/app/providers';

export default async function HomeLayout({ children }: { children: React.ReactNode }) {
  const { dict, locale } = await getI18n();

  return (
    <Providers>
    <div className="flex flex-1 flex-col">
      <SiteHeader dict={{ nav: dict.nav, language: dict.language, theme: dict.theme }} />
      <main className="flex-1">{children}</main>
      <SiteFooter dict={dict} locale={locale} />
    </div>
    </Providers>
  );
}
