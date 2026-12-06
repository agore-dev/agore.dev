import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { Button } from '@/components/ui/button';
import { GitHubIcon } from '@/components/brand/social-icons';
import { getI18n } from '@/lib/i18n/dictionaries';
import { localePath } from '@/lib/i18n/config';
import { projects } from '@/lib/projects';
import { siteConfig } from '@/lib/shared';
import { EcosystemMap } from './ecosystem-map';

const values = [projects.length, 1, 1, 100];

export async function Hero() {
  const { locale, dict } = await getI18n();
  const hero = dict.home.hero;

  return (
    <section className="container-page pt-3 md:pt-5">
      <div className="noise relative overflow-hidden rounded-[26px] border border-white/8 bg-[#0a0f17] text-[#f4f7fb] shadow-[0_40px_120px_-60px_rgba(9,18,33,0.7)] md:rounded-[34px]">
        <AnimatedGridPattern
          className="text-white/[0.09]"
          maxOpacity={0.2}
          numSquares={44}
          width={52}
          height={52}
          duration={6}
        />
        <div className="pointer-events-none absolute -top-48 left-1/2 h-[520px] w-[860px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(104,224,180,0.22),rgba(104,224,180,0.04),transparent)]" />
        <div className="pointer-events-none absolute -right-40 top-1/3 size-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(138,143,240,0.18),transparent)]" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(76,195,255,0.12),transparent)]" />

        <div className="relative px-5 pt-14 pb-6 sm:px-8 md:px-12 md:pt-24 md:pb-9">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.045] py-1 pr-3 pl-1 text-[11px] text-white/60">
              <span className="rounded-full bg-brand-mint px-2 py-0.5 text-[9px] font-semibold tracking-wide text-[#06251a] uppercase">
                {hero.badge}
              </span>
              <ShieldCheck className="size-3 text-brand-mint" />
              {hero.badgeSub}
            </div>

            <h1 className="display mt-7 max-w-[18ch] text-white">
              {hero.titleBefore}
              <span className="gradient-text whitespace-nowrap">{hero.titleAccent}</span>
              {hero.titleBreakAfterAccent ? <br /> : null}
              <span className="whitespace-nowrap">{hero.titleAfter}</span>
            </h1>

            <p className="mt-6 max-w-3xl text-[1.02rem] leading-relaxed text-white/55 md:text-[1.15rem]">
              {hero.description}
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                variant="brand"
                className="h-11 w-full rounded-full px-6 sm:w-auto"
              >
                <Link href={localePath(locale, '/projects')}>
                  {hero.explore}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 w-full rounded-full border-white/15 bg-white/[0.03] px-6 text-white hover:border-white/30 hover:bg-white/[0.07] sm:w-auto"
              >
                <Link href={siteConfig.github} target="_blank" rel="noreferrer">
                  <GitHubIcon className="size-4" />
                  {hero.github}
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>

            <p className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-white/30">
              {hero.chips.map((chip, index) => (
                <span key={chip} className="inline-flex items-center gap-1.5">
                  <span
                    className={
                      index === 0
                        ? 'size-1.5 rounded-full bg-brand-mint'
                        : index === 1
                          ? 'size-1.5 rounded-full bg-brand-periwinkle'
                          : 'size-1.5 rounded-full bg-[#4cc3ff]'
                    }
                  />
                  {chip}
                </span>
              ))}
            </p>
          </div>

          <EcosystemMap locale={locale} dict={dict} />
        </div>
      </div>

      <div className="grid grid-cols-2 border-b border-border md:grid-cols-4">
        {hero.stats.map((stat, i) => (
          <div
            key={stat.label}
            className={
              'px-4 py-7 md:px-6' +
              (i % 2 === 1 ? ' border-l border-border' : '') +
              (i >= 2 ? ' border-t border-border md:border-t-0' : '') +
              (i === 2 ? ' md:border-l' : '') +
              (i === 3 ? ' md:border-l' : '')
            }
          >
            <div className="flex items-baseline gap-0.5">
              <span className="text-3xl font-semibold tracking-[-0.04em] md:text-[2.1rem]">
                <NumberTicker value={values[i]} />
              </span>
              <span className="text-lg font-medium text-brand-periwinkle">
                {i === 3 ? '%' : ''}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] font-medium text-foreground/80">{stat.label}</p>
            <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/70">{stat.hint}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
