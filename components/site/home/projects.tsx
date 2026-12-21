import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { AgoreLogo } from '@/components/brand/logo';
import { GitHubIcon } from '@/components/brand/social-icons';
import { Section, SectionHeading } from '@/components/site/section-heading';
import { Button } from '@/components/ui/button';
import { localePath } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/dictionaries';
import { accentClasses, projects, projectUrl } from '@/lib/projects';
import { siteConfig } from '@/lib/shared';
import { cn } from '@/lib/utils';

export async function Projects() {
  const { locale, dict } = await getI18n();
  const copy = dict.home.projects;

  return (
    <Section id="projects" className="scroll-mt-16">
      <SectionHeading
        eyebrow={copy.eyebrow}
        title={
          <>
            {copy.titleBefore}
            {locale === 'zh' ? '' : ' '}
            <br className="hidden sm:block" />
            {copy.titleAfter}
          </>
        }
        description={copy.description}
        action={
          <Button asChild variant="outline" className="group rounded-full">
            <Link href={siteConfig.github} target="_blank" rel="noreferrer">
              {copy.allGithub}
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        }
      />

      <div className="mt-12 space-y-8 md:space-y-12">
        {projects.map((project, index) => {
          const accent = accentClasses[project.accent];
          const reversed = index % 2 === 1;
          const href = projectUrl(locale, project);

          return (
            <BlurFade key={project.name} delay={0.04 + index * 0.06}>
              <article className="group overflow-hidden rounded-3xl border border-border bg-card transition-colors hover:border-foreground/15">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Editorial / copy column */}
                  <div
                    className={cn(
                      'flex min-w-0 flex-col justify-between p-7 sm:p-9 lg:col-span-5 lg:p-11',
                      reversed && 'lg:order-2',
                    )}
                  >
                    <div>
                      <div className="mb-10 flex flex-wrap items-center justify-between gap-3 sm:mb-12">
                        <AgoreLogo
                          href={null}
                          brandProduct={project.productTag}
                          brandProductClassName={accent.text}
                          markClassName="size-6"
                        />
                        <span className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {project.license}
                        </span>
                      </div>
                      <h3 className="text-[1.55rem] leading-[1.15] font-semibold tracking-[-0.035em] text-foreground md:text-[1.85rem]">
                        {project.headline[locale]}
                      </h3>

                      <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
                        {project.description[locale]}
                      </p>

                      <ul className="mt-6 space-y-2.5">
                        {project.highlights[locale].map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2.5 text-[13px] text-foreground/80"
                          >
                            <span
                              className={cn(
                                'flex size-4 shrink-0 items-center justify-center rounded-full border',
                                accent.bg,
                                accent.border,
                                accent.text,
                              )}
                            >
                              <Check className="size-2.5" />
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 pt-6 border-t border-border">
                      <p className="rounded-xl border border-border bg-muted/45 px-3.5 py-2.5 font-mono text-[11.5px] break-words text-foreground/85">
                        <span className="mr-2 select-none text-muted-foreground">$</span>
                        {project.install}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <Button asChild size="sm" className="h-9 rounded-full px-5">
                          <a href={href}>
                            {copy.openSite}
                            <ArrowUpRight className="size-3.5" />
                          </a>
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="h-9 rounded-full px-4"
                        >
                          <a href={project.repo} target="_blank" rel="noreferrer">
                            <GitHubIcon className="size-3.5" />
                            {copy.viewSource}
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Immersive visual showcase column */}
                  <div
                    className={cn(
                      'relative flex min-w-0 flex-col justify-between overflow-hidden border-t border-border bg-[#0a0f17] p-6 text-white sm:p-8 lg:col-span-7 lg:border-t-0 lg:p-11',
                      reversed ? 'lg:order-1 lg:border-r' : 'lg:border-l',
                    )}
                  >
                    <div
                      className={cn(
                        'pointer-events-none absolute -top-24 -right-24 size-[380px] rounded-full opacity-90 transition-opacity duration-500 group-hover:opacity-100',
                        accent.glow,
                      )}
                    />
                    <div className="surface-grid pointer-events-none absolute inset-0 opacity-[0.14]" />

                    <div className="relative flex items-center justify-between text-[11px] font-mono text-white/55">
                      <span className="inline-flex items-center gap-2">
                        <span className={cn('size-2 rounded-full', accent.dot)} />
                        {project.label[locale]}
                      </span>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                    </div>

                    <div className="relative my-7 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1420]/90 shadow-[0_24px_64px_-28px_rgba(0,0,0,0.85)] backdrop-blur-sm">
                      <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.03] px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="size-2.5 rounded-full bg-white/15" />
                          <span className="size-2.5 rounded-full bg-white/15" />
                          <span className="size-2.5 rounded-full bg-white/15" />
                        </div>
                        <span className="font-mono text-[10.5px] text-white/55">
                          {project.preview.title}
                        </span>
                        <span className="w-8" />
                      </div>

                      <div className="overflow-x-auto p-5 font-mono text-[12px] leading-6">
                        <p className="text-white/90">
                          <span className={cn('mr-2 select-none', accent.darkText)}>$</span>
                          {project.preview.command}
                        </p>
                        <div className="mt-3 space-y-0.5">
                          {project.preview.lines.map((line, lineIdx) => (
                            <p
                              key={`${project.name}-line-${lineIdx}`}
                              className={cn(
                                'whitespace-pre-wrap break-words sm:whitespace-pre sm:break-normal',
                                line.tone === 'accent'
                                  ? accent.darkText
                                  : line.tone === 'muted'
                                    ? 'text-white/55'
                                    : 'text-white/75',
                              )}
                            >
                              {line.text || '\u00A0'}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="relative flex items-center justify-between border-t border-white/8 pt-4 font-mono text-[11px] text-white/55">
                      <span>{project.domain}</span>
                      <a
                        href={href}
                        className="inline-flex items-center gap-1 text-white/70 transition-colors hover:text-white"
                      >
                        {copy.exploreDocs}
                        <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            </BlurFade>
          );
        })}
      </div>

      {/* Quiet extensible footer strip for future projects */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[13.5px] font-medium text-foreground/90">{copy.moreTitle}</p>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{copy.moreText}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[12.5px]">
          <Link
            href={localePath(locale, '/principles')}
            className="inline-flex items-center gap-1 font-medium text-foreground/80 transition-colors hover:text-foreground"
          >
            {copy.readPrinciples}
            <ArrowRight className="size-3.5" />
          </Link>
          <Link
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            {copy.followGithub}
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </Section>
  );
}
