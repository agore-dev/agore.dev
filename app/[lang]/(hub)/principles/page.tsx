import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BoundariesVisual, DogfoodVisual, OriginVisual, TasteVisual } from '@/components/site/principles-visuals';
import { Button } from '@/components/ui/button';
import { isLocale, localePath } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { localizedMetadata } from '@/lib/i18n/metadata';
import { siteConfig } from '@/lib/shared';
import { cn } from '@/lib/utils';

type PageParams = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: PageParams }): Promise<Metadata> {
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
      <section className="relative overflow-hidden border-b border-border">
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]" aria-hidden="true" />
        <div className="relative container-page py-20 md:py-28">
          <div className="max-w-4xl">
            <div className="flex items-center gap-3">
              <span className="size-1.5 bg-brand-mint" aria-hidden="true" />
              <p className="eyebrow">{copy.eyebrow}</p>
            </div>
            <h1 className="display mt-8">
              {copy.titleBefore}
              <span className="text-brand-mint-ink">{copy.titleAccent}</span>
            </h1>
            <p className="mt-7 max-w-2xl text-[1.02rem] leading-8 text-muted-foreground md:text-[1.12rem]">{copy.description}</p>
            <div className="mt-10 flex flex-wrap items-center gap-2.5">
              {copy.anchors.map((anchor) => (
                <a
                  key={anchor.href}
                  href={anchor.href}
                  className="inline-flex items-center gap-2 border border-border bg-card px-3.5 py-2 font-mono text-[11px] text-muted-foreground transition-colors hover:border-brand-mint/45 hover:bg-brand-mint-soft hover:text-foreground"
                >
                  <span className="text-brand-mint-ink">{anchor.num}</span>
                  <span>{anchor.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="origin" className="container-page scroll-mt-20 py-20 md:py-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14">
          <BlurFade delay={0.04}>
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-brand-mint" aria-hidden="true" />
                <p className="eyebrow">{copy.originEyebrow}</p>
              </div>
              <h2 className="h2-display mt-5">{copy.originTitle}</h2>
              {copy.originParagraphs.map((paragraph) => (
                <p key={paragraph} className="mt-5 max-w-xl text-[15px] leading-8 text-muted-foreground">{paragraph}</p>
              ))}
            </div>
          </BlurFade>
          <BlurFade delay={0.1}>
            <OriginVisual pronounce={copy.originPronounce} tagline={copy.originTagline} />
          </BlurFade>
        </div>
      </section>

      <section id="engineering-principles" className="border-t border-border bg-secondary/35 py-20 md:py-28">
        <div className="container-page">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-brand-periwinkle" aria-hidden="true" />
              <p className="eyebrow">{copy.principlesEyebrow}</p>
            </div>
            <h2 className="h2-display mt-5">{copy.principlesTitle}</h2>
          </div>

          <div className="mt-14 space-y-8 md:space-y-12">
            {copy.principles.map((item, index) => {
              const reversed = index % 2 === 1;
              const accentText = reversed ? 'text-brand-periwinkle-ink' : 'text-brand-mint-ink';
              return (
                <BlurFade key={item.title} delay={0.05 + index * 0.06}>
                  <article id={`principle-${index + 1}`} className="brand-panel relative scroll-mt-24 overflow-hidden">
                    <div className="grid lg:grid-cols-12">
                      <div className={cn('flex flex-col justify-between p-7 sm:p-9 lg:col-span-5 lg:p-11', reversed && 'lg:order-2')}>
                        <div>
                          <div className="flex items-center gap-3">
                            <span className={cn(
                              'inline-flex min-w-11 justify-center border px-2 py-1.5 font-mono text-[13px] leading-none font-medium tracking-[0.08em]',
                              reversed ? 'border-brand-periwinkle/35 bg-brand-periwinkle-soft text-brand-periwinkle-ink' : 'border-brand-mint/35 bg-brand-mint-soft text-brand-mint-ink',
                            )}>
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="h-px flex-1 bg-border" />
                            <span className={cn('font-mono text-[10px] tracking-[0.16em] uppercase', accentText)}>{item.kicker}</span>
                          </div>
                          <h3 className="h3-display mt-7 !text-[1.65rem] break-words">{item.title}</h3>
                          <p className="mt-5 text-[14.5px] leading-8 text-muted-foreground">{item.summary}</p>
                        </div>
                        <div className="mt-8 flex flex-wrap gap-2 border-t border-border pt-6">
                          {item.keywords.map((keyword) => (
                            <span key={keyword} className="border border-border bg-secondary/55 px-3 py-1 font-mono text-[11px] text-foreground/75">{keyword}</span>
                          ))}
                        </div>
                      </div>
                      <div className={cn('min-w-0 border-t border-border lg:col-span-7 lg:border-t-0', reversed ? 'lg:order-1 lg:border-r' : 'lg:border-l')}>
                        {visuals[index]}
                      </div>
                    </div>
                  </article>
                </BlurFade>
              );
            })}
          </div>

          <BlurFade className="mt-16" delay={0.04}>
            <div className="brand-panel flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center md:p-9">
              <div>
                <h2 className="h3-display !text-[1.35rem]">{copy.ctaTitle}</h2>
                <p className="mt-2 text-[13px] leading-6 text-muted-foreground">{copy.ctaText}</p>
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
