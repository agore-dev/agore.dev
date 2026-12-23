import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { BlurFade } from '@/components/magicui/blur-fade';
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
      <section data-surface="dark" className="border-b-2 border-brand-mint bg-[#0a0f17] text-[#f4f7fb]">
        <div className="container-page py-20 md:py-28">
          <div className="max-w-4xl">
            <span className="inline-flex border border-brand-mint bg-brand-mint px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#111318] uppercase shadow-[4px_4px_0_#8a8ff0]">
              {copy.eyebrow}
            </span>
            <h1 className="display mt-8 text-white">
              {copy.titleBefore}
              <span className="text-brand-mint">{copy.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.8] text-white/65 md:text-[1.12rem]">
              {copy.description}
            </p>

            {/* Quick visual anchors */}
            <div className="mt-10 flex flex-wrap items-center gap-2.5">
              {copy.anchors.map((anchor) => (
                <a
                  key={anchor.href}
                  href={anchor.href}
                  className="inline-flex items-center gap-2 border border-white/20 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-white/70 transition-colors hover:border-brand-mint hover:bg-brand-mint/10 hover:text-white"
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
              <p className="eyebrow border-l-4 border-brand-mint pl-3">{copy.originEyebrow}</p>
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
        className="border-t-2 border-brand-periwinkle bg-[#0a0f17] py-16 text-[#f4f7fb] md:py-24"
      >
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow border-l-4 border-brand-periwinkle pl-3 text-white/70">{copy.principlesEyebrow}</p>
            <h2 className="h2-display mt-4 text-white">{copy.principlesTitle}</h2>
          </div>

          <div className="mt-12 space-y-8 md:space-y-12">
            {copy.principles.map((item, index) => {
              const reversed = index % 2 === 1;
              const accentClass = reversed
                ? 'border-brand-periwinkle bg-brand-periwinkle'
                : 'border-brand-mint bg-brand-mint';
              const accentText = reversed
                ? 'text-brand-periwinkle-ink dark:text-brand-periwinkle'
                : 'text-brand-mint-ink dark:text-brand-mint';
              return (
                <BlurFade key={item.title} delay={0.05 + index * 0.06}>
                  <article
                    id={`principle-${index + 1}`}
                    className={cn(
                      'relative scroll-mt-24 overflow-hidden border-2 border-foreground/20 bg-card text-foreground',
                      reversed
                        ? 'shadow-[8px_8px_0_var(--brand-periwinkle)]'
                        : 'shadow-[8px_8px_0_var(--brand-mint)]',
                    )}
                  >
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
                            <span
                              className={cn(
                                'inline-flex min-w-11 justify-center border px-2 py-1.5 font-mono text-[13px] leading-none font-semibold tracking-[0.08em] text-[#111318]',
                                accentClass,
                              )}
                            >
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="h-px flex-1 bg-foreground/15" />
                            <span className={cn('font-mono text-[10px] tracking-[0.16em] uppercase', accentText)}>
                              {item.kicker}
                            </span>
                          </div>

                          <h3 className="mt-6 text-[1.5rem] leading-[1.25] font-semibold tracking-[-0.03em] break-words text-foreground md:text-[1.75rem]">
                            {item.title}
                          </h3>

                          <p className="mt-4 text-[14.5px] leading-[1.8] text-muted-foreground">
                            {item.summary}
                          </p>
                        </div>

                        <div className="mt-7 flex flex-wrap gap-2 border-t border-foreground/15 pt-6">
                          {item.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="border border-foreground/20 bg-muted/45 px-3 py-1 font-mono text-[11px] text-foreground/75"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Bespoke dark visual canvas */}
                      <div
                        className={cn(
                          'min-w-0 border-t border-foreground/20 lg:col-span-7 lg:border-t-0',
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
          <BlurFade className="mt-16" delay={0.04}>
            <div className="flex flex-col items-start justify-between gap-5 border-2 border-foreground/20 bg-card p-7 text-foreground shadow-[7px_7px_0_var(--brand-periwinkle)] sm:flex-row sm:items-center md:p-9">
              <div>
                <h2 className="text-[1.2rem] font-semibold">{copy.ctaTitle}</h2>
                <p className="mt-1.5 text-[13px] text-muted-foreground">{copy.ctaText}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button asChild>
                  <Link href={`${localePath(locale)}#projects`}>
                    {copy.exploreProjects}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={siteConfig.github} target="_blank" rel="noreferrer">
                    {copy.githubOrg}
                    <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </BlurFade>
        </div>
      </section>
    </div>
  );
}
