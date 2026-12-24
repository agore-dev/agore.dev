import type { Metadata } from 'next';
import { ArrowUpRight, FileCode2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { BlurFade } from '@/components/magicui/blur-fade';
import { ColorCard, LockupShowcase } from '@/components/brand/brand-controls';
import { REGISTRY_PRESETS } from '@/components/brand/registry-entries';
import { RegistryTerminal } from '@/components/brand/registry-terminal';
import { TypographySpecimen } from '@/components/brand/typography-specimen';
import { LogoGuides } from '@/components/brand/logo-guides';
import { LockupGuides } from '@/components/brand/lockup-guides';
import { GraphicLanguage } from '@/components/brand/graphic-language';
import { Button } from '@/components/ui/button';
import { isLocale } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { localizedMetadata } from '@/lib/i18n/metadata';
import { highlightTerminalCommand } from '@/lib/terminal-highlight';

type PageParams = Promise<{ lang: string }>;

const semanticTokens = [
  { name: '--background', light: '#F7F7F2', dark: '#111318' },
  { name: '--card', light: '#FFFFFF', dark: '#181B22' },
  { name: '--muted', light: '#EFEFE8', dark: '#1F232C' },
  { name: '--foreground', light: '#111318', dark: '#F5F5F0' },
  { name: '--muted-foreground', light: '#464C57', dark: '#AAB3C2' },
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
  const typeScaleRows = [
    { token: 'DISPLAY / 700', size: '48px', leading: '1.06', tracking: '-0.03em', sample: copy.displaySample, className: 'font-display-en text-3xl leading-[1.06] font-bold tracking-[-0.03em] sm:text-5xl' },
    { token: 'H2 / 600', size: '32px', leading: '1.20', tracking: '-0.018em', sample: copy.serifSample, className: 'font-display-sc text-2xl leading-[1.2] font-semibold tracking-[-0.018em] sm:text-3xl' },
    { token: 'BODY / 400', size: '16px', leading: '1.75', tracking: '0em', sample: copy.bodySample, className: 'font-sans text-base leading-7' },
    { token: 'MONO / 500', size: '13px', leading: '1.75', tracking: '0.02em', sample: 'AGORE / 024 · BASELINE 92.5 · #68E0B4', className: 'font-mono text-[13px] leading-6 tracking-[0.02em]' },
  ];

  return (
    <div data-brand-page="" className="bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-border" aria-labelledby="brand-hero">
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-[8%] hidden w-px bg-border/60 lg:block" aria-hidden="true" />
        <div className="relative container-page grid items-center gap-14 py-20 md:py-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:py-32">
          <div className="min-w-0">
            <div className="flex items-center gap-3 font-mono text-[13px] tracking-[0.16em] text-muted-foreground uppercase">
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
              <span lang="en" className="font-mono text-[13px] tracking-[0.14em] text-brand-periwinkle-ink uppercase">Paper / Ink / Signal</span>
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
              <p className="font-mono text-[13px] tracking-[0.08em] text-muted-foreground">{copy.heroNote}</p>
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
                  <span lang="en" className="font-mono text-[13px] tracking-[0.14em] text-muted-foreground uppercase">Principle</span>
                </div>
                <h3 className="h3-display mt-8 !text-[1.55rem]">{principle.title}</h3>
                <p className="mt-4 text-[15px] leading-7 text-muted-foreground">{principle.text}</p>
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
                <span lang="en" className="font-mono text-[13px] text-muted-foreground">06 RULES</span>
              </div>
              <ol className="mt-2">
                {copy.rules.map((rule, index) => (
                  <li key={rule} className="flex gap-4 border-b border-border py-4 text-sm leading-6 text-muted-foreground last:border-b-0">
                    <span className="mt-0.5 shrink-0 font-mono text-[13px] text-brand-mint-ink">0{index + 1}</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
          <div className="mt-6 space-y-6">
            <LockupGuides title="AGORE" src="/brand/agore-lockup.svg" width={282.451} downloadHref="/brand/agore-lockup.svg" downloadLabel={copy.downloadLockup} />
            <LockupGuides title="AGORE | SKILL" src="/brand/agore-skill-lockup.svg" width={493.747} divider downloadHref="/brand/agore-skill-lockup.svg" downloadLabel={copy.downloadLockup} />
            <LockupGuides title="AGORE | EVAL" src="/brand/agore-eval-lockup.svg" width={482.529} divider downloadHref="/brand/agore-eval-lockup.svg" downloadLabel={copy.downloadLockup} />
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
          <p className="hidden max-w-md text-right text-[15px] leading-7 text-muted-foreground md:block">{copy.tokenDescription}</p>
        </div>
        <p className="mt-4 text-[15px] leading-7 text-muted-foreground md:hidden">{copy.tokenDescription}</p>
        <div className="brand-panel mt-7 overflow-x-auto">
          <table className="w-full min-w-[43rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-secondary/45 font-mono text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
                <th className="px-5 py-3.5 font-medium">CSS variable</th>
                <th className="px-5 py-3.5 font-medium">Light / Paper</th>
                <th className="px-5 py-3.5 font-medium">Dark / Ink</th>
              </tr>
            </thead>
            <tbody>
              {semanticTokens.map((token) => (
                <tr key={token.name} className="border-b border-border last:border-b-0">
                  <th className="px-5 py-4 font-mono text-[14px] font-normal text-foreground">{token.name}</th>
                  {[token.light, token.dark].map((hex) => (
                    <td key={hex} className="px-5 py-4">
                      <span className="inline-flex items-center gap-3 font-mono text-[14px] text-muted-foreground">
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
          <div className="mt-14">
            <TypographySpecimen
              zhSpecimenLabel={copy.typeZhSpecimenLabel}
              enSpecimenLabel={copy.typeEnSpecimenLabel}
              sansLabel={copy.sansLabel}
              monoLabel={copy.monoLabel}
              weightLabel={copy.typeWeightLabel}
              presetLabel={copy.typePresetLabel}
              scaleTitle={copy.typeScaleTitle}
              presets={copy.typePresets}
              scaleRows={typeScaleRows}
            />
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
        <div className="container-page">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-brand-mint" aria-hidden="true" />
                <p className="eyebrow">{copy.registryEyebrow}</p>
              </div>
              <h2 id="registry-install" className="h2-display mt-5">{copy.registryTitle}</h2>
              <p className="mt-5 text-[15px] leading-7 text-muted-foreground">{copy.registryDescription}</p>
            </div>
            <div className="shrink-0">
              <Button asChild variant="outline" size="lg" className="h-auto min-h-11 border-border bg-card px-5 py-3 font-mono text-[15px] shadow-none hover:bg-secondary">
                <a href="https://github.com/agore-dev/agore.dev/blob/main/docs/shadcn-registry.md" target="_blank" rel="noreferrer">
                  <FileCode2 className="size-4 shrink-0 text-brand-mint-ink" />
                  {copy.registryCta}
                  <ArrowUpRight className="size-4 shrink-0" />
                </a>
              </Button>
            </div>
          </div>
          <RegistryTerminal
            className="mt-10 w-full"
            defaultCommand={copy.registryCommand}
            highlightedCommands={{
              brand: await highlightTerminalCommand(copy.registryCommand),
              mark: await highlightTerminalCommand(REGISTRY_PRESETS.mark.command),
              logo: await highlightTerminalCommand(REGISTRY_PRESETS.logo.command),
              tokens: await highlightTerminalCommand(REGISTRY_PRESETS.tokens.command),
            }}
            copyLabel={copy.copy}
            copiedLabel={copy.copied}
            outputLabel={copy.registryOutput}
          />
          <p className="mt-5 font-mono text-[13px] tracking-[0.06em] text-muted-foreground">{copy.registryNote}</p>
        </div>
      </section>
    </div>
  );
}
