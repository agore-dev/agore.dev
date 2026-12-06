import Link from 'next/link';
import { ArrowUpRight, GitFork, Heart, KeyRound, Layers, ShieldCheck } from 'lucide-react';
import { Meteors } from '@/components/magicui/meteors';
import { Button } from '@/components/ui/button';
import { GitHubIcon } from '@/components/brand/social-icons';
import { localePath } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/dictionaries';
import { siteConfig } from '@/lib/shared';

export async function OpenSourceCta() {
  const { locale, dict } = await getI18n();
  const copy = dict.home.cta;
  const icons = [ShieldCheck, Layers, KeyRound, GitFork, Heart];

  return (
    <section className="container-page py-20 md:py-24">
      <div className="noise relative overflow-hidden rounded-[30px] border border-white/10 bg-[#0a0f17] px-6 py-16 text-center text-white md:px-12 md:py-24">
        <Meteors number={18} className="absolute inset-0 overflow-hidden" />
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(104,224,180,0.16),transparent)]" />
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-[0.12] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />

        <div className="relative mx-auto max-w-2xl">
          <p className="eyebrow justify-center text-white/40">{copy.eyebrow}</p>
          <h2 className="h2-display mt-4 text-white">
            {copy.titleBefore}
            <br />
            <span className="gradient-text">{copy.titleAccent}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[0.95rem] leading-relaxed text-white/50">
            {copy.description}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" variant="brand" className="h-11 w-full rounded-full px-6 sm:w-auto">
              <Link href={siteConfig.github} target="_blank" rel="noreferrer">
                <GitHubIcon className="size-4" />
                {copy.githubOrg}
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-11 w-full rounded-full border-white/15 bg-white/[0.03] px-6 text-white hover:border-white/30 hover:bg-white/[0.07] sm:w-auto"
            >
              <Link href={localePath(locale, '/projects')}>{copy.browse}</Link>
            </Button>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[11px] text-white/35">
            {copy.chips.map((chip, index) => {
              const Icon = icons[index] ?? ShieldCheck;
              return (
                <span key={chip} className="inline-flex items-center gap-1.5">
                  <Icon className="size-3 text-brand-mint" />
                  {chip}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
