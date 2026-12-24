import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GitHubIcon } from '@/components/brand/social-icons';
import { getI18n } from '@/lib/i18n/dictionaries';
import { localePath } from '@/lib/i18n/config';
import { siteConfig } from '@/lib/shared';

export async function Hero() {
  const { locale, dict } = await getI18n();
  const hero = dict.home.hero;

  return (
    <section>
      <div className="relative overflow-hidden border-b border-border">
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]" aria-hidden="true" />
        <div className="relative container-page pt-16 pb-10 md:pt-28 md:pb-16">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 border border-border bg-card py-1 pr-3 pl-1 text-[15px] text-muted-foreground shadow-[0_1px_2px_rgba(17,19,24,0.03)]">
              <span className="bg-brand-mint-soft px-2 py-0.5 text-[13px] font-semibold tracking-wide text-brand-mint-ink uppercase">
                {hero.badge}
              </span>
              <ShieldCheck className="size-3 text-brand-mint-ink" />
              {hero.badgeSub}
            </div>

            <h1 className="display display-hero mt-8 max-w-4xl">
              {hero.titleBefore}
              {locale === 'en' ? <br className="hidden md:block" /> : null}
              <span className="text-brand-mint-ink">{hero.titleAccent}</span>
              {hero.titleBreakAfterAccent ? <br /> : null}
              <span>{hero.titleAfter}</span>
            </h1>

            <p className="mt-7 max-w-3xl text-[1.02rem] leading-8 text-muted-foreground md:text-[1.15rem]">
              {hero.description}
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <Button asChild size="lg" variant="brand" className="h-11 w-full px-6 sm:w-auto">
                <Link href={`${localePath(locale)}#projects`}>
                  {hero.explore}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 w-full border-border bg-card px-6 hover:bg-secondary sm:w-auto">
                <Link href={siteConfig.github} target="_blank" rel="noreferrer">
                  <GitHubIcon className="size-4" />
                  {hero.github}
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>

            <p className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[15px] text-muted-foreground">
              {hero.chips.map((chip, index) => (
                <span key={chip} className="inline-flex items-center gap-1.5">
                  <span className={index === 0 ? 'size-1.5 bg-brand-mint' : index === 1 ? 'size-1.5 bg-brand-periwinkle' : 'size-1.5 bg-foreground/30'} />
                  {chip}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>

      <div className="container-page">
        <div className="brand-panel mt-8 grid grid-cols-2 md:mt-10 md:grid-cols-4">
          {hero.highlights.map((item, i) => (
            <div
              key={item.title}
              className={
                'px-4 py-6 md:px-6' +
                (i % 2 === 1 ? ' border-l border-border' : '') +
                (i >= 2 ? ' border-t border-border md:border-t-0' : '') +
                (i === 2 ? ' md:border-l' : '') +
                (i === 3 ? ' md:border-l' : '')
              }
            >
              <p className="font-mono text-[13px] tracking-[0.14em] text-brand-periwinkle-ink uppercase">
                {item.kicker}
              </p>
              <p className="mt-2 font-display text-[1.05rem] font-semibold tracking-[-0.02em] text-foreground">
                {item.title}
              </p>
              <p className="mt-1.5 font-mono text-[15px] text-muted-foreground">{item.hint}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
