import type { Metadata } from 'next';
import { ArrowUpRight, FileCode2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { BlurFade } from '@/components/magicui/blur-fade';
import { ColorCard, LockupShowcase, RegistryCommand } from '@/components/brand/brand-controls';
import { LogoGuides } from '@/components/brand/logo-guides';
import { LockupGuides } from '@/components/brand/lockup-guides';
import { GraphicLanguage } from '@/components/brand/graphic-language';
import { Button } from '@/components/ui/button';
import { isLocale } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { localizedMetadata } from '@/lib/i18n/metadata';

type PageParams = Promise<{ lang: string }>;

const semanticTokens = [
  { name: '--background', light: '#F7F7F2', dark: '#111318' },
  { name: '--card', light: '#FFFFFF', dark: '#181B22' },
  { name: '--muted', light: '#EFEFE8', dark: '#1F232C' },
  { name: '--foreground', light: '#111318', dark: '#F5F5F0' },
  { name: '--muted-foreground', light: '#555B66', dark: '#9BA3B0' },
  { name: '--border', light: '#E2E1D8', dark: '#2A2F3B' },
  { name: '--brand-mint-ink', light: '#0A6B4A', dark: '#68E0B4' },
  { name: '--brand-periwinkle-ink', light: '#4C46B6', dark: '#A7ABFF' },
];

function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  accent = 'mint',
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  accent?: 'mint' | 'periwinkle';
}) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className={`h-px w-8 ${accent === 'mint' ? 'bg-brand-mint' : 'bg-brand-periwinkle'}`} aria-hidden="true" />
        <p className="eyebrow">{eyebrow}</p>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
        <h2 id={id} className="h2-display max-w-4xl">{title}</h2>
        <p className="max-w-xl text-[15px] leading-7 text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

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
  const colorHex = ['#68E0B4', '#8A8FF0', '#111318', '#F7F7F2'];
  const copyLabels = { copy: copy.copy, copied: copy.copied };

  return (
    <div data-brand-page="" className="bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-border" aria-labelledby="brand-hero">
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-[8%] hidden w-px bg-border/60 lg:block" aria-hidden="true" />
        <div className="relative container-page grid items-center gap-14 py-20 md:py-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:py-32">
          <div className="min-w-0">
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              <span className="size-1.5 bg-brand-mint" aria-hidden="true" />
              <span>{copy.eyebrow}</span>
            </div>
            <h1 id="brand-hero" className="display mt-8 max-w-4xl">
              <span className="block">{copy.titleBefore}</span>
              <span className="block">{copy.titleAccent}</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-muted-foreground md:text-[1.0625rem]">
              {copy.description}
            </p>
            <div className="mt-10 flex max-w-xl items-center gap-4 border-t border-border pt-5">
              <span lang="en" className="font-mono text-[9px] tracking-[0.14em] text-brand-periwinkle-ink uppercase">Paper / Ink / Signal</span>
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
              <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground">{copy.heroNote}</p>
            </div>
          </div>
          <div className="min-w-0">
            <LockupShowcase lightLabel={copy.lockupLight} darkLabel={copy.lockupDark} previewLabel={copy.lockupPreview} />
          </div>
        </div>
      </section>

      <section className="container-page py-20 md:py-28" aria-labelledby="brand-position">
        <SectionHeader id="brand-position" eyebrow={copy.positionEyebrow} title={copy.positionTitle} description={copy.positionDescription} />
        <BlurFade className="mt-14">
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-3">
            {copy.principles.map((principle, index) => (
              <article key={principle.title} className="relative border-t border-border pt-6">
                <span className={`absolute top-[-1px] left-0 h-px w-12 ${index === 1 ? 'bg-brand-periwinkle' : 'bg-brand-mint'}`} aria-hidden="true" />
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-4xl font-extralight tracking-[-0.08em] text-foreground/35">0{index + 1}</span>
                  <span lang="en" className="font-mono text-[8px] tracking-[0.14em] text-muted-foreground uppercase">Principle</span>
                </div>
                <h3 className="h3-display mt-8 !text-[1.55rem]">{principle.title}</h3>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{principle.text}</p>
              </article>
            ))}
          </div>
        </BlurFade>
      </section>

      <section className="border-y border-border bg-secondary/35 py-20 md:py-28" aria-labelledby="logo-construction">
        <div className="container-page">
          <SectionHeader id="logo-construction" eyebrow={copy.logoEyebrow} title={copy.logoTitle} description={copy.logoDescription} accent="periwinkle" />
          <div className="mt-14 grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
            <LogoGuides
              clearSpaceLabel={copy.clearSpaceLabel}
              minimumLabel={copy.minimumLabel}
              symbolMinimum={copy.symbolMinimum}
              lockupMinimum={copy.lockupMinimum}
              symbolAlt={copy.symbolAlt}
              downloadLabel={copy.downloadSymbol}
            />
            <aside className="brand-panel h-fit p-6 sm:p-7">
              <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
                <h3 className="h3-display !text-[1.45rem]">{copy.rulesTitle}</h3>
                <span lang="en" className="font-mono text-[9px] text-muted-foreground">06 RULES</span>
              </div>
              <ol className="mt-2">
                {copy.rules.map((rule, index) => (
                  <li key={rule} className="flex gap-4 border-b border-border py-4 text-sm leading-6 text-muted-foreground last:border-b-0">
                    <span className="mt-0.5 shrink-0 font-mono text-[10px] text-brand-mint-ink">0{index + 1}</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
          <div className="mt-6 space-y-6">
            <LockupGuides title="AGORE" src="/brand/agore-lockup.svg" width={276.451} downloadHref="/brand/agore-lockup.svg" downloadLabel={copy.downloadLockup} />
            <LockupGuides title="AGORE | SKILL" src="/brand/agore-skill-lockup.svg" width={487.747} divider downloadHref="/brand/agore-skill-lockup.svg" downloadLabel={copy.downloadLockup} />
            <LockupGuides title="AGORE | EVAL" src="/brand/agore-eval-lockup.svg" width={476.529} divider downloadHref="/brand/agore-eval-lockup.svg" downloadLabel={copy.downloadLockup} />
          </div>
        </div>
      </section>

      <section className="container-page py-20 md:py-28" aria-labelledby="color-system">
        <SectionHeader id="color-system" eyebrow={copy.colorEyebrow} title={copy.colorTitle} description={copy.colorDescription} />
        <BlurFade className="mt-14">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {copy.colorLabels.map((name, index) => (
              <ColorCard
                key={colorHex[index]}
                name={name}
                hex={colorHex[index]}
                usage={copy.colorUsage[index]}
                constraint={copy.colorText[index]}
                labels={copyLabels}
              />
            ))}
          </div>
        </BlurFade>
        <div className="mt-16 flex items-end justify-between gap-6">
          <div>
            <p lang="en" className="eyebrow">Design tokens / Light + dark</p>
            <h3 className="h3-display mt-4">{copy.tokenTitle}</h3>
          </div>
          <p className="hidden max-w-md text-right text-xs leading-6 text-muted-foreground md:block">{copy.tokenDescription}</p>
        </div>
        <p className="mt-4 text-xs leading-6 text-muted-foreground md:hidden">{copy.tokenDescription}</p>
        <div className="brand-panel mt-7 overflow-x-auto">
          <table className="w-full min-w-[43rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-secondary/45 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                <th className="px-5 py-3.5 font-medium">CSS variable</th>
                <th className="px-5 py-3.5 font-medium">Light / Paper</th>
                <th className="px-5 py-3.5 font-medium">Dark / Ink</th>
              </tr>
            </thead>
            <tbody>
              {semanticTokens.map((token) => (
                <tr key={token.name} className="border-b border-border last:border-b-0">
                  <th className="px-5 py-4 font-mono text-[11px] font-normal text-foreground">{token.name}</th>
                  {[token.light, token.dark].map((hex) => (
                    <td key={hex} className="px-5 py-4">
                      <span className="inline-flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
                        <span className="size-5 border border-foreground/10" style={{ backgroundColor: hex }} aria-hidden="true" />
                        {hex}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/35 py-20 md:py-28" aria-labelledby="typography-system">
        <div className="container-page">
          <SectionHeader id="typography-system" eyebrow={copy.typeEyebrow} title={copy.typeTitle} description={copy.typeDescription} accent="periwinkle" />
          <div className="brand-panel mt-14 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase sm:px-7">
              <span lang="en">Bilingual type scale / 04 roles</span>
              <span lang="en">Self-hosted / 400—700</span>
            </div>
            <div className="grid border-b border-border lg:grid-cols-[11rem_minmax(0,1fr)]">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase lg:flex-col lg:items-start lg:justify-start lg:gap-2 lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
                <span>01 / Display</span><span>700 / 1.06</span>
              </div>
              <div className="min-w-0 p-6 sm:p-8 lg:p-10">
                <p lang="en" className="font-display-en text-[clamp(2.35rem,5vw,4.75rem)] leading-[1.06] font-bold tracking-[-0.035em]">{copy.displaySample}</p>
                <p lang="en" className="mt-6 font-mono text-[9px] tracking-[0.1em] text-brand-periwinkle-ink uppercase">Playfair Display / English editorial display / 600 + 700</p>
              </div>
            </div>
            <div className="grid border-b border-border lg:grid-cols-[11rem_minmax(0,1fr)]">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase lg:flex-col lg:items-start lg:justify-start lg:gap-2 lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
                <span>02 / H2</span><span>600 / 1.20</span>
              </div>
              <div className="min-w-0 p-6 sm:p-8 lg:p-10">
                <p lang="zh-CN" className="font-display-sc max-w-4xl text-[clamp(1.8rem,3.4vw,3.15rem)] leading-[1.2] font-semibold tracking-[-0.018em]">{copy.serifSample}</p>
                <p lang="en" className="mt-6 font-mono text-[9px] tracking-[0.1em] text-brand-mint-ink uppercase">Noto Serif SC / Chinese editorial display / 600 + 700</p>
              </div>
            </div>
            <div className="grid border-b border-border lg:grid-cols-[11rem_minmax(0,1fr)]">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase lg:flex-col lg:items-start lg:justify-start lg:gap-2 lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
                <span>03 / Body</span><span>400 / 1.75</span>
              </div>
              <div className="min-w-0 p-6 sm:p-8">
                <p className="max-w-3xl font-sans text-base leading-8">{copy.bodySample}</p>
                <p className="mt-5 font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">{copy.sansLabel} / 400 + 500 + 600</p>
              </div>
            </div>
            <div className="grid lg:grid-cols-[11rem_minmax(0,1fr)]">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase lg:flex-col lg:items-start lg:justify-start lg:gap-2 lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
                <span>04 / Mono</span><span>500 / 1.75</span>
              </div>
              <div className="min-w-0 p-6 font-mono text-xs leading-7 sm:p-8 sm:text-sm">
                <p>AGORE / LOCKUP 01 · VIEWBOX 39.5 37.5</p>
                <p className="text-brand-mint-ink">BASELINE 92.5 · CENTER 72 · #68E0B4</p>
                <p className="mt-5 text-[9px] tracking-[0.1em] text-muted-foreground uppercase">{copy.monoLabel} / Tabular numerals</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-20 md:py-28" aria-labelledby="graphic-language">
        <SectionHeader id="graphic-language" eyebrow={copy.graphicEyebrow} title={copy.graphicTitle} description={copy.graphicDescription} />
        <BlurFade className="mt-14">
          <GraphicLanguage items={copy.graphicItems} />
        </BlurFade>
      </section>

      <section className="border-t border-border bg-secondary/35 py-20 md:py-24" aria-labelledby="registry-install">
        <div className="container-page grid items-end gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <SectionHeader id="registry-install" eyebrow={copy.registryEyebrow} title={copy.registryTitle} description={copy.registryDescription} />
            <RegistryCommand command={copy.registryCommand} labels={copyLabels} />
            <p className="mt-5 font-mono text-[10px] tracking-[0.06em] text-muted-foreground">{copy.registryNote}</p>
          </div>
          <div className="min-w-0 lg:pb-12 lg:text-right">
            <Button asChild variant="outline" size="lg" className="h-auto min-h-11 max-w-full min-w-0 shrink flex-wrap border-border bg-card px-5 py-3 text-center font-mono text-xs whitespace-normal shadow-none hover:bg-secondary">
              <a href="https://github.com/agore-dev/agore.dev/blob/main/docs/shadcn-registry.md" target="_blank" rel="noreferrer">
                <FileCode2 className="size-4 shrink-0 text-brand-mint-ink" />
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
