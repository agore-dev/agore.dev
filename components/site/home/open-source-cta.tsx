import Link from 'next/link';
import { ArrowUpRight, GitFork, Heart, KeyRound, Layers, ShieldCheck } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { RegistryTerminal } from '@/components/brand/registry-terminal';
import { Button } from '@/components/ui/button';
import { GitHubIcon } from '@/components/brand/social-icons';
import { localePath } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/dictionaries';
import { siteConfig } from '@/lib/shared';

export async function OpenSourceCta() {
  const { locale, dict } = await getI18n();
  const copy = dict.home.cta;
  const registry = dict.brandPage;
  const icons = [ShieldCheck, Layers, KeyRound, GitFork, Heart];

  return (
    <section className="border-t border-border bg-secondary/25">
      <div className="container-page py-20 text-center md:py-24">
        <BlurFade className="mx-auto max-w-2xl" delay={0.04}>
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-7 bg-brand-periwinkle" aria-hidden="true" />
            <p className="eyebrow">{copy.eyebrow}</p>
            <span className="h-px w-7 bg-brand-periwinkle" aria-hidden="true" />
          </div>
          <h2 className="h2-display mt-6">
            {copy.titleBefore}
            <br />
            <span className="text-brand-mint-ink">{copy.titleAccent}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[0.95rem] leading-7 text-muted-foreground">{copy.description}</p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" variant="brand" className="h-11 w-full px-6 sm:w-auto">
              <Link href={siteConfig.github} target="_blank" rel="noreferrer">
                <GitHubIcon className="size-4" />
                {copy.githubOrg}
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 w-full border-border bg-card px-6 hover:bg-secondary sm:w-auto">
              <Link href={localePath(locale, '/principles')}>{copy.browse}</Link>
            </Button>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[15px] text-muted-foreground">
            {copy.chips.map((chip, index) => {
              const Icon = icons[index] ?? ShieldCheck;
              return (
                <span key={chip} className="inline-flex items-center gap-1.5">
                  <Icon className="size-3 text-brand-mint-ink" />
                  {chip}
                </span>
              );
            })}
          </div>
        </BlurFade>
        <BlurFade className="mx-auto mt-12 max-w-5xl" delay={0.08}>
          <RegistryTerminal
            defaultCommand={registry.registryCommand}
            copyLabel={registry.copy}
            copiedLabel={registry.copied}
            outputLabel={registry.registryOutput}
          />
        </BlurFade>
      </div>
    </section>
  );
}
