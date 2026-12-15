import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import {
  BoundariesVisual,
  DogfoodVisual,
  OriginVisual,
  TasteVisual,
} from '@/components/site/principles-visuals';
import { Button } from '@/components/ui/button';
import { isLocale, localePath } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { localizedMetadata } from '@/lib/i18n/metadata';
import { siteConfig } from '@/lib/shared';
import { cn } from '@/lib/utils';

type PageParams = Promise<{ lang: string }>;

export async function generateMetadata({
  params,
}: {
  params: PageParams;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionaryFor(lang);
  return localizedMetadata({
    locale: lang,
    path: '/principles',
    title: dict.principlesPage.metaTitle,
    description: dict.principlesPage.metaDescription,
  });
}

export default async function PrinciplesPage({ params }: { params: PageParams }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang;
  const dict = getDictionaryFor(locale);
  const copy = dict.principlesPage;

  const visuals = [
    <BoundariesVisual key="boundaries" locale={locale} />,
    <TasteVisual key="taste" locale={locale} />,
    <DogfoodVisual key="dogfood" locale={locale} />,
  ];

  return (
    <div>
      {/* Full-bleed dark editorial hero */}
      <section className="noise relative overflow-hidden border-b border-white/5 bg-[#0a0f17] text-[#f4f7fb]">
        <AnimatedGridPattern
          className="text-white/[0.08]"
          maxOpacity={0.18}
          numSquares={36}
          width={56}
          height={56}
          duration={6}
        />
        <div className="pointer-events-none absolute -top-44 left-1/2 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(104,224,180,0.20),rgba(138,143,240,0.08),transparent)]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 size-[380px] rounded-full bg-[radial-gradient(closest-side,rgba(138,143,240,0.16),transparent)]" />

        <div className="relative container-page py-20 md:py-28">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.045] px-3.5 py-1 font-mono text-[11px] tracking-[0.14em] text-brand-mint uppercase">
              {copy.eyebrow}
            </span>
            <h1 className="display mt-7 text-white">
              {copy.titleBefore}
              <span className="gradient-text">{copy.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.8] text-white/60 md:text-[1.12rem]">
              {copy.description}
            </p>

            {/* Quick visual anchors */}
            <div className="mt-10 flex flex-wrap items-center gap-2.5">
              {copy.anchors.map((anchor) => (
                <a
                  key={anchor.href}
                  href={anchor.href}
                  className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-white/70 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                >
                  <span className="text-brand-mint">{anchor.num}</span>
                  <span>{anchor.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 01 · Origin */}
      <section id="origin" className="container-page scroll-mt-20 py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14">
          <BlurFade delay={0.04}>
            <div>
              <p className="eyebrow">{copy.originEyebrow}</p>
              <h2 className="h2-display mt-4">{copy.originTitle}</h2>
              {copy.originParagraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-4 max-w-xl text-[15px] leading-[1.8] text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </BlurFade>
          <BlurFade delay={0.1}>
            <OriginVisual pronounce={copy.originPronounce} tagline={copy.originTagline} />
          </BlurFade>
        </div>
      </section>

      {/* 02 · Design Principles — alternating visual story blocks */}
      <section
        id="design-principles"
        className="border-t border-border bg-muted/20 py-16 md:py-24"
      >
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">{copy.principlesEyebrow}</p>
            <h2 className="h2-display mt-4">{copy.principlesTitle}</h2>
          </div>

          <div className="mt-12 space-y-8 md:space-y-12">
            {copy.principles.map((item, index) => {
              const reversed = index % 2 === 1;
              return (
                <BlurFade key={item.title} delay={0.05 + index * 0.06}>
                  <article
                    id={`principle-${index + 1}`}
                    className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
                  >
                    <BorderBeam
                      size={220}
                      duration={14}
                      delay={index * 3}
                      borderRadius={24}
                      colorFrom={index === 1 ? 'var(--brand-periwinkle)' : 'var(--brand-mint)'}
                      colorTo={index === 1 ? 'var(--brand-mint)' : 'var(--brand-periwinkle)'}
                    />
                    <div className="grid lg:grid-cols-12">
                      {/* Concise editorial column */}
                      <div
                        className={cn(
                          'flex flex-col justify-between p-7 sm:p-9 lg:col-span-5 lg:p-11',
                          reversed && 'lg:order-2',
                        )}
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[2.2rem] leading-none font-bold tracking-[-0.05em] text-foreground/15">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="h-px flex-1 bg-border" />
                            <span className="font-mono text-[10px] tracking-[0.16em] text-[#0b6b4b] uppercase dark:text-brand-mint">
                              {item.kicker}
                            </span>
                          </div>

                          <h3 className="mt-6 text-[1.5rem] leading-[1.25] font-semibold tracking-[-0.03em] text-foreground md:text-[1.75rem]">
                            {item.title}
                          </h3>

                          <p className="mt-4 text-[14.5px] leading-[1.8] text-muted-foreground">
                            {item.summary}
                          </p>
                        </div>

                        <div className="mt-7 flex flex-wrap gap-2 border-t border-border pt-6">
                          {item.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="rounded-full border border-border bg-muted/45 px-3 py-1 font-mono text-[11px] text-foreground/75"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Bespoke dark visual canvas */}
                      <div
                        className={cn(
                          'border-t border-border lg:col-span-7 lg:border-t-0',
                          reversed ? 'lg:order-1 lg:border-r' : 'lg:border-l',
                        )}
                      >
                        {visuals[index]}
                      </div>
                    </div>
                  </article>
                </BlurFade>
              );
            })}
          </div>

          {/* Bottom CTA */}
          <div className="mt-16 flex flex-col items-start justify-between gap-5 rounded-3xl border border-border bg-card p-7 sm:flex-row sm:items-center md:p-9">
            <div>
              <h2 className="text-[1.2rem] font-semibold">{copy.ctaTitle}</h2>
              <p className="mt-1.5 text-[13px] text-muted-foreground">{copy.ctaText}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button asChild className="rounded-full">
                <Link href={`${localePath(locale)}#projects`}>
                  {copy.exploreProjects}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full">
                <Link href={siteConfig.github} target="_blank" rel="noreferrer">
                  {copy.githubOrg}
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
