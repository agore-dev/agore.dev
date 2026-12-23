import Link from 'next/link';
import { ArrowUpRight, GitFork, Heart, KeyRound, Layers, ShieldCheck } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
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
    <section data-surface="dark" className="border-t-2 border-brand-periwinkle bg-[#0a0f17] text-white">
      <div className="container-page py-20 text-center md:py-24">
        <BlurFade className="mx-auto max-w-2xl" delay={0.04}>
          <p className="eyebrow justify-center border border-brand-mint bg-brand-mint px-3 py-1.5 text-[#111318] shadow-[4px_4px_0_#8a8ff0]">
            {copy.eyebrow}
          </p>
          <h2 className="h2-display mt-6 text-white">
            {copy.titleBefore}
            <br />
            <span className="text-brand-mint">{copy.titleAccent}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[0.95rem] leading-relaxed text-white/60">
            {copy.description}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" variant="brand" className="h-11 w-full px-6 sm:w-auto">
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
              className="h-11 w-full border-white/25 bg-white/[0.03] px-6 text-white hover:border-brand-mint hover:bg-white/[0.07] sm:w-auto"
            >
              <Link href={localePath(locale, '/principles')}>{copy.browse}</Link>
            </Button>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[11px] text-white/65">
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
        </BlurFade>
      </div>
    </section>
  );
}
