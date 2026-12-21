import type { Metadata } from 'next';
import { ArrowUpRight, Download, FileCode2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { AgoreLogo } from '@/components/brand/logo';
import { LogoGuides } from '@/components/brand/logo-guides';
import { LockupGuides } from '@/components/brand/lockup-guides';
import { GraphicLanguage } from '@/components/brand/graphic-language';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';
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
  const products = directory.projects.map((project) => ({
    name: `${directory.name} ${project.productTag}`,
    ...project,
  }));
  const colors = [
    { name: copy.colorLabels[0], hex: '#68E0B4', text: '#111318' },
    { name: copy.colorLabels[1], hex: '#8A8FF0', text: '#111318' },
    { name: copy.colorLabels[2], hex: '#111318', text: '#F7F7F2' },
    { name: copy.colorLabels[3], hex: '#F7F7F2', text: '#111318' },
  ];

  return (
    <div>
      <section className="noise relative overflow-hidden border-b border-white/5 bg-[#0a0f17] text-[#f4f7fb]">
        <AnimatedGridPattern className="text-white/[0.08]" maxOpacity={0.16} numSquares={32} width={56} height={56} duration={7} />
        <div className="pointer-events-none absolute -top-44 right-0 size-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(104,224,180,0.15),rgba(138,143,240,0.07),transparent)]" />
        <div className="relative container-page grid items-center gap-12 py-20 md:py-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex rounded-full border border-white/12 bg-white/[0.045] px-3.5 py-1 font-mono text-[11px] tracking-[0.14em] text-brand-mint uppercase">
              {copy.eyebrow}
            </span>
            <h1 className="display mt-7 text-white">
              {copy.titleBefore}
              <span className="gradient-text">{copy.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.8] text-white/60 md:text-[1.12rem]">
              {copy.description}
            </p>
            <p className="mt-8 font-mono text-[11px] tracking-[0.12em] text-white/45">{copy.heroNote}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="border border-white/15 bg-[#f7f7f2] p-8 text-[#111318] shadow-[10px_10px_0_rgba(138,143,240,0.55)]">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#111318]/55">
                <span>PRIMARY LOCKUP</span>
                <span>SVG / 01</span>
              </div>
              <img className="mt-12 w-full" src="/brand/agore-lockup.svg" alt="Agore" />
              <div className="mt-12 flex gap-3 font-mono text-[10px] tracking-[0.12em] text-[#111318]/60">
                <span className="border border-[#111318]/15 px-2.5 py-1">SKILL</span>
                <span className="border border-[#111318]/15 px-2.5 py-1">EVAL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24" aria-labelledby="brand-position">
        <p className="eyebrow">{copy.positionEyebrow}</p>
        <h2 id="brand-position" className="h2-display mt-5 max-w-4xl">{copy.positionTitle}</h2>
        <p className="lede mt-5">{copy.positionDescription}</p>
        <div className="mt-12 grid border-t border-border sm:grid-cols-3">
          {copy.principles.map((principle, index) => (
            <article key={principle.title} className="border-b border-border py-7 sm:border-b-0 sm:px-7 sm:not-last:border-r sm:first:pl-0 sm:last:pr-0">
              <span className="font-mono text-xs text-brand-mint">0{index + 1}</span>
              <h3 className="mt-5 text-xl font-semibold">{principle.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{principle.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/25 py-16 md:py-24" aria-labelledby="logo-construction">
        <div className="container-page">
          <p className="eyebrow">{copy.logoEyebrow}</p>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 id="logo-construction" className="h2-display mt-5">{copy.logoTitle}</h2>
            </div>
            <p className="lede lg:col-span-5">{copy.logoDescription}</p>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <LogoGuides
                clearSpaceLabel={copy.clearSpaceLabel}
                minimumLabel={copy.minimumLabel}
                symbolMinimum={copy.symbolMinimum}
                lockupMinimum={copy.lockupMinimum}
              />
              <div className="mt-6 space-y-6">
                <LockupGuides title="AGORE" src="/brand/agore-lockup.svg" width={350} />
                <LockupGuides title="AGORE | SKILL" src="/brand/agore-skill-lockup.svg" width={570} divider />
                <LockupGuides title="AGORE | EVAL" src="/brand/agore-eval-lockup.svg" width={570} divider />
              </div>
            </div>
            <div className="lg:col-span-4">
              <h3 className="text-lg font-semibold">{copy.rulesTitle}</h3>
              <ul className="mt-5 space-y-4">
                {copy.rules.map((rule, index) => (
                  <li key={rule} className="flex gap-3 text-sm leading-7 text-muted-foreground">
                    <span className="mt-2 size-1.5 shrink-0 bg-brand-mint" aria-hidden="true" />
                    <span><span className="mr-2 font-mono text-[10px] text-muted-foreground/60">0{index + 1}</span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24" aria-labelledby="brand-assets">
        <p className="eyebrow">{copy.assetsEyebrow}</p>
        <h2 id="brand-assets" className="h2-display mt-5">{copy.assetsTitle}</h2>
        <p className="lede mt-5">{copy.assetsDescription}</p>

        <div className="mt-12 space-y-6">
          <article className="grid border border-border bg-[#f7f7f2] text-[#111318] lg:grid-cols-12">
            <div className="flex flex-col justify-between border-b border-[#111318]/10 p-7 lg:col-span-4 lg:border-r lg:border-b-0">
              <div>
                <AgoreLogo href={null} />
                <p className="mt-6 font-mono text-[10px] tracking-[0.12em] text-[#111318]/55">{copy.symbolLabel}</p>
                <img className="mx-auto mt-10 size-28" src={`/brand/${directory.symbol}`} alt="Agore symbol" />
              </div>
              <Button asChild variant="outline" size="sm" className="mt-10 w-fit rounded-full border-[#111318]/15 text-[#111318] hover:bg-[#111318]/5">
                <a href={`/brand/${directory.symbol}`} download>
                  <Download className="size-3.5" />
                  {copy.downloadSymbol}
                </a>
              </Button>
            </div>
            <div className="flex flex-col justify-between p-7 lg:col-span-8">
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#111318]/55">{copy.lockupLabel}</p>
                <img className="mt-10 h-20 w-auto max-w-full sm:h-24" src={`/brand/${directory.lockup}`} alt="Agore lockup" />
              </div>
              <Button asChild variant="outline" size="sm" className="mt-10 w-fit rounded-full border-[#111318]/15 text-[#111318] hover:bg-[#111318]/5">
                <a href={`/brand/${directory.lockup}`} download>
                  <Download className="size-3.5" />
                  {copy.downloadLockup}
                </a>
              </Button>
            </div>
          </article>

          {products.map((product) => (
            <article key={product.id} className="border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-7">
                <AgoreLogo href={null} brandProduct={product.productTag} brandProductClassName={product.productTag === 'EVAL' ? 'text-brand-periwinkle' : 'text-brand-mint'} />
                <span className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground">SVG / ORIGINAL</span>
              </div>
              <div className="flex flex-col justify-between bg-[#f7f7f2] p-7 text-[#111318]">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.12em] text-[#111318]/55">{copy.lockupLabel}</p>
                  <div className="mt-10 overflow-x-auto">
                    <img className="h-20 w-auto max-w-full sm:h-24" src={`/brand/${product.lockup}`} alt={`${product.name} lockup`} />
                  </div>
                </div>
                <Button asChild variant="outline" size="sm" className="mt-10 w-fit rounded-full border-[#111318]/15 text-[#111318] hover:bg-[#111318]/5">
                  <a href={`/brand/${product.lockup}`} download>
                    <Download className="size-3.5" />
                    {copy.downloadLockup}
                  </a>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-[#0a0f17] py-16 text-[#f4f7fb] md:py-24">
        <div className="container-page">
          <p className="eyebrow text-white/45">{copy.colorEyebrow}</p>
          <h2 className="h2-display mt-5">{copy.colorTitle}</h2>
          <p className="mt-5 max-w-2xl leading-7 text-white/55">{copy.colorDescription}</p>
          <div className="mt-10 grid border border-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {colors.map((color) => (
              <div key={color.name} className="flex min-h-52 flex-col justify-between border-white/15 p-5 not-last:border-b sm:not-last:border-r sm:not-last:border-b-0 lg:not-last:border-r lg:not-last:border-b-0" style={{ backgroundColor: color.hex, color: color.text }}>
                <span className="font-mono text-xs">{color.hex}</span>
                <span className="text-xl font-semibold">{color.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <p className="eyebrow">{copy.typeEyebrow}</p>
        <h2 className="h2-display mt-5 max-w-4xl">{copy.typeTitle}</h2>
        <p className="lede mt-5">{copy.typeDescription}</p>
        <div className="mt-12 border border-border bg-card">
          <div className="border-b border-border p-7 sm:p-10">
            <p className="font-display text-[clamp(2.1rem,5vw,4.5rem)] leading-tight font-semibold tracking-[-0.035em]">{copy.displaySample}</p>
          </div>
          <div className="grid sm:grid-cols-2">
            <p className="border-b border-border p-5 font-sans text-sm sm:border-r sm:border-b-0">{copy.sansLabel}</p>
            <p className="p-5 font-mono text-sm">{copy.monoLabel}</p>
          </div>
        </div>
      </section>

      <section className="border-y border-white/5 bg-[#0a0f17] py-16 text-[#f4f7fb] md:py-24" aria-labelledby="graphic-language">
        <div className="container-page">
          <p className="eyebrow text-white/45">{copy.graphicEyebrow}</p>
          <h2 id="graphic-language" className="h2-display mt-5">{copy.graphicTitle}</h2>
          <p className="mt-5 max-w-2xl leading-7 text-white/55">{copy.graphicDescription}</p>
          <div className="mt-12">
            <GraphicLanguage items={copy.graphicItems} />
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24" aria-labelledby="brand-practice">
        <p className="eyebrow">{copy.practiceEyebrow}</p>
        <h2 id="brand-practice" className="h2-display mt-5 max-w-4xl">{copy.practiceTitle}</h2>
        <p className="lede mt-5">{copy.practiceDescription}</p>
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {products.map((product) => (
            <article key={product.id} className="border border-border bg-card p-7">
              <AgoreLogo href={null} brandProduct={product.productTag} brandProductClassName={product.productTag === 'EVAL' ? 'text-brand-periwinkle' : 'text-brand-mint'} />
              <h3 className="mt-8 text-2xl font-semibold tracking-[-0.025em]">{product.slogan[lang]}</h3>
              <p className="mt-3 font-mono text-[10px] tracking-[0.08em] text-muted-foreground">{product.docsHost}</p>
              <Button asChild variant="outline" size="sm" className="mt-7 rounded-full">
                <a href={product.docs[lang]}>
                  {copy.practiceCta}
                  <ArrowUpRight className="size-3.5" />
                </a>
              </Button>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-muted/30 py-16 md:py-20">
        <div className="container-page grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="eyebrow">{copy.registryEyebrow}</p>
            <h2 className="h2-display mt-5">{copy.registryTitle}</h2>
            <p className="lede mt-5">{copy.registryDescription}</p>
            <div className="mt-8 overflow-x-auto border border-border bg-[#0a0f17] p-5 font-mono text-xs text-brand-mint">
              <span className="mr-2 select-none text-white/45">$</span>{copy.registryCommand}
            </div>
            <p className="mt-4 font-mono text-[10px] tracking-[0.08em] text-muted-foreground">{copy.registryNote}</p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Button asChild size="lg" className="rounded-full">
              <a href="https://github.com/agore-dev/agore.dev/blob/main/docs/shadcn-registry.md" target="_blank" rel="noreferrer">
                <FileCode2 className="size-4" />
                {copy.registryCta}
                <ArrowUpRight className="size-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
