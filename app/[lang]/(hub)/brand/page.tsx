import type { Metadata } from 'next';
import { ArrowUpRight, FileCode2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { BlurFade } from '@/components/magicui/blur-fade';
import { LogoGuides } from '@/components/brand/logo-guides';
import { LockupGuides } from '@/components/brand/lockup-guides';
import { GraphicLanguage } from '@/components/brand/graphic-language';
import { Button } from '@/components/ui/button';
import { isLocale } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { localizedMetadata } from '@/lib/i18n/metadata';
import directory from '@/registry/agore-projects.json';

type PageParams = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: PageParams }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionaryFor(lang);
  return localizedMetadata({
    locale: lang,
    path: '/brand',
    title: dict.brandPage.metaTitle,
    description: dict.brandPage.metaDescription,
  });
}

export default async function BrandPage({ params }: { params: PageParams }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = getDictionaryFor(lang).brandPage;
  const colors = [
    { name: copy.colorLabels[0], hex: '#68E0B4', text: '#111318' },
    { name: copy.colorLabels[1], hex: '#8A8FF0', text: '#111318' },
    { name: copy.colorLabels[2], hex: '#111318', text: '#F7F7F2' },
    { name: copy.colorLabels[3], hex: '#F7F7F2', text: '#111318' },
  ];

  return (
    <div>
      <section data-surface="dark" className="relative overflow-hidden border-b-2 border-brand-mint bg-[#0a0f17] text-[#f4f7fb]">
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-10" aria-hidden="true" />
        <div className="relative container-page grid items-center gap-12 py-20 md:py-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="min-w-0">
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
            <p className="mt-8 border-l-2 border-brand-periwinkle pl-4 font-mono text-[11px] tracking-[0.12em] text-white/50">{copy.heroNote}</p>
          </div>
          <div className="min-w-0 pb-2 pr-1">
            <div className="border-2 border-[#111318] bg-[#f7f7f2] text-[#111318] shadow-[10px_10px_0_#68e0b4]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111318] px-5 py-3 font-mono text-[10px] tracking-[0.14em] text-[#555961]">
                <span lang="en">PRIMARY LOCKUP</span>
                <span lang="en">SVG / 01</span>
              </div>
              <div className="px-7 py-10 sm:px-9">
                <img className="w-full" src="/brand/agore-lockup.svg" alt="Agore" />
                <div className="mt-10 flex flex-wrap gap-3 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#111318]">
                  <span lang="en" className="border border-[#111318] bg-brand-mint px-2.5 py-1">SKILL</span>
                  <span lang="en" className="border border-[#111318] bg-brand-periwinkle px-2.5 py-1">EVAL</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24" aria-labelledby="brand-position">
        <p className="eyebrow border-l-4 border-brand-mint pl-3">{copy.positionEyebrow}</p>
        <h2 id="brand-position" className="h2-display mt-5 max-w-4xl">{copy.positionTitle}</h2>
        <p className="lede mt-5">{copy.positionDescription}</p>
        <BlurFade className="mt-12">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-px border border-foreground/25 bg-border shadow-[7px_7px_0_var(--brand-periwinkle)]">
            {copy.principles.map((principle, index) => (
              <article key={principle.title} className="bg-card p-6 sm:p-7">
                <span className="inline-flex min-w-8 justify-center border border-brand-mint bg-brand-mint px-1.5 py-1 font-mono text-xs font-semibold text-[#111318]">0{index + 1}</span>
                <h3 className="mt-6 text-xl font-semibold">{principle.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{principle.text}</p>
              </article>
            ))}
          </div>
        </BlurFade>
      </section>

      <section className="border-y border-border bg-muted/30 py-16 md:py-24" aria-labelledby="logo-construction">
        <div className="container-page">
          <p className="eyebrow border-l-4 border-brand-periwinkle pl-3">{copy.logoEyebrow}</p>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
            <div className="min-w-0">
              <h2 id="logo-construction" className="h2-display mt-5">{copy.logoTitle}</h2>
            </div>
            <p className="lede min-w-0">{copy.logoDescription}</p>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
            <div className="min-w-0">
              <LogoGuides
                clearSpaceLabel={copy.clearSpaceLabel}
                minimumLabel={copy.minimumLabel}
                symbolMinimum={copy.symbolMinimum}
                lockupMinimum={copy.lockupMinimum}
                symbolAlt={copy.symbolAlt}
                downloadLabel={copy.downloadSymbol}
              />
              <div className="mt-6 space-y-6">
                <LockupGuides title="AGORE" src="/brand/agore-lockup.svg" width={276.451} downloadHref="/brand/agore-lockup.svg" downloadLabel={copy.downloadLockup} />
                <LockupGuides title="AGORE | SKILL" src="/brand/agore-skill-lockup.svg" width={487.747} divider downloadHref="/brand/agore-skill-lockup.svg" downloadLabel={copy.downloadLockup} />
                <LockupGuides title="AGORE | EVAL" src="/brand/agore-eval-lockup.svg" width={476.529} divider downloadHref="/brand/agore-eval-lockup.svg" downloadLabel={copy.downloadLockup} />
              </div>
            </div>
            <div className="min-w-0 border border-foreground/25 bg-card p-6 shadow-[6px_6px_0_var(--brand-mint)]">
              <h3 className="border-b border-border pb-5 text-lg font-semibold">{copy.rulesTitle}</h3>
              <ul className="mt-5 space-y-4">
                {copy.rules.map((rule, index) => (
                  <li key={rule} className="flex gap-3 text-sm leading-7 text-muted-foreground">
                    <span className="mt-2 size-1.5 shrink-0 bg-brand-mint" aria-hidden="true" />
                    <span><span className="mr-2 font-mono text-[10px] text-muted-foreground">0{index + 1}</span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section data-surface="dark" className="border-y-2 border-brand-periwinkle bg-[#0a0f17] py-16 text-[#f4f7fb] md:py-24">
        <div className="container-page">
          <p className="eyebrow border-l-4 border-brand-mint pl-3 text-white/55">{copy.colorEyebrow}</p>
          <h2 className="h2-display mt-5">{copy.colorTitle}</h2>
          <p className="mt-5 max-w-2xl leading-7 text-white/60">{copy.colorDescription}</p>
          <BlurFade className="mt-10">
            <div className="grid gap-px border-2 border-white/70 bg-white/70 shadow-[8px_8px_0_#8a8ff0] sm:grid-cols-2 lg:grid-cols-4">
              {colors.map((color) => (
                <div key={color.name} className="flex min-h-56 flex-col justify-between p-5" style={{ backgroundColor: color.hex, color: color.text }}>
                  <span className="w-fit border border-current px-2 py-1 font-mono text-xs">{color.hex}</span>
                  <span className="text-xl font-semibold">{color.name}</span>
                </div>
              ))}
            </div>
          </BlurFade>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <p className="eyebrow border-l-4 border-brand-periwinkle pl-3">{copy.typeEyebrow}</p>
        <h2 className="h2-display mt-5 max-w-4xl">{copy.typeTitle}</h2>
        <p className="lede mt-5">{copy.typeDescription}</p>
        <div className="mt-12 border border-foreground/30 bg-card shadow-[8px_8px_0_var(--brand-periwinkle)]">
          <div className="border-b border-border p-7 sm:p-10">
            <p lang="en" className="font-display text-[clamp(2.1rem,5vw,4.5rem)] leading-tight font-semibold tracking-[-0.035em]">{copy.displaySample}</p>
          </div>
          <div className="grid gap-px bg-border sm:grid-cols-2">
            <p className="bg-card p-5 font-sans text-sm">{copy.sansLabel}</p>
            <p className="bg-card p-5 font-mono text-sm">{copy.monoLabel}</p>
          </div>
        </div>
      </section>

      <section data-surface="dark" className="border-y-2 border-brand-mint bg-[#0a0f17] py-16 text-[#f4f7fb] md:py-24" aria-labelledby="graphic-language">
        <div className="container-page">
          <p className="eyebrow border-l-4 border-brand-periwinkle pl-3 text-white/55">{copy.graphicEyebrow}</p>
          <h2 id="graphic-language" className="h2-display mt-5">{copy.graphicTitle}</h2>
          <p className="mt-5 max-w-2xl leading-7 text-white/55">{copy.graphicDescription}</p>
          <BlurFade className="mt-12">
            <GraphicLanguage items={copy.graphicItems} />
          </BlurFade>
        </div>
      </section>

      <section className="border-t border-border bg-muted/30 py-16 md:py-20">
        <div className="container-page grid items-end gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <p className="eyebrow border-l-4 border-brand-mint pl-3">{copy.registryEyebrow}</p>
            <h2 className="h2-display mt-5">{copy.registryTitle}</h2>
            <p className="lede mt-5">{copy.registryDescription}</p>
            <div className="mt-8 overflow-x-auto border border-foreground/30 bg-[#0a0f17] p-5 font-mono text-xs whitespace-pre-wrap break-words text-brand-mint shadow-[6px_6px_0_var(--brand-mint)]">
              <span className="mr-2 select-none text-white/65">$</span>{copy.registryCommand}
            </div>
            <p className="mt-5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground">{copy.registryNote}</p>
          </div>
          <div className="min-w-0 lg:text-right">
            <Button asChild size="lg" className="h-auto min-h-12 max-w-full min-w-0 shrink flex-wrap whitespace-normal break-words rounded-none border border-brand-mint bg-brand-mint px-5 py-3 text-center font-mono leading-snug text-[#111318] shadow-[5px_5px_0_#8a8ff0] transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-mint hover:shadow-[7px_7px_0_#8a8ff0] active:translate-x-0 active:translate-y-0 active:shadow-[3px_3px_0_#8a8ff0]">
              <a href="https://github.com/agore-dev/agore.dev/blob/main/docs/shadcn-registry.md" target="_blank" rel="noreferrer">
                <FileCode2 className="size-4 shrink-0" />
                <span className="min-w-0 break-words">{copy.registryCta}</span>
                <ArrowUpRight className="size-4 shrink-0" />
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
