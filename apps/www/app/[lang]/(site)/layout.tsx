import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { getI18n } from '@/lib/i18n/dictionaries';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { dict, locale } = await getI18n();

  return (
    <>
      <SiteHeader dict={{ nav: dict.nav, language: dict.language, theme: dict.theme }} />
      <main className="flex-1">{children}</main>
      <SiteFooter dict={dict} locale={locale} />
    </>
  );
}
