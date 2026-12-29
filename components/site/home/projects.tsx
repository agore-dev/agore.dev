import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { TerminalSequence } from '@/components/motion/terminal-sequence';
import { AgoreLogo } from '@/components/brand/logo';
import { GitHubIcon } from '@/components/brand/social-icons';
import { Section, SectionHeading } from '@/components/site/section-heading';
import { Button } from '@/components/ui/button';
import { localePath } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/dictionaries';
import { accentClasses, projects, projectUrl } from '@/lib/projects';
import { siteConfig } from '@/lib/shared';
import { highlightTerminalCommand } from '@/lib/terminal-highlight';
import { cn } from '@/lib/utils';

export async function Projects() {
  const { locale, dict } = await getI18n();
  const copy = dict.home.projects;
  const highlightedCommands = await Promise.all(
    projects.map((project) => highlightTerminalCommand(project.preview.command)),
  );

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
          <Button asChild variant="outline" className="group">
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
            <BlurFade key={project.name} delay={0.04 + index * 0.08}>
              <article
                className="brand-panel group overflow-hidden transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[0_24px_50px_-40px_rgba(17,19,24,0.35)]"
              >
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
                        <span className="border border-foreground/20 bg-muted/50 px-2.5 py-0.5 font-mono text-[13px] text-muted-foreground">
                          {project.license}
                        </span>
                      </div>
                      <h3 className="text-[1.55rem] leading-[1.15] font-semibold tracking-[-0.035em] break-words text-foreground md:text-[1.85rem]">
                        {project.headline[locale]}
                      </h3>

                      <p className="mt-4 text-[15px] leading-7 text-muted-foreground">
                        {project.description[locale]}
                      </p>

                      <ul className="mt-6 space-y-2.5">
                        {project.highlights[locale].map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2.5 text-[15px] text-foreground/85"
                          >
                            <span
                              className={cn(
                                'flex size-4 shrink-0 items-center justify-center border border-[#111318]/20 text-[#111318]',
                                project.accent === 'mint' ? 'bg-brand-mint' : 'bg-brand-periwinkle',
                              )}
                            >
                              <Check className="size-2.5" />
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 border-t border-foreground/15 pt-6">
                      <p className="border border-foreground/20 bg-muted/45 px-3.5 py-2.5 font-mono text-[14px] break-words text-foreground/85">
                        <span className="mr-2 select-none text-brand-mint-ink dark:text-brand-mint">$</span>
                        {project.install}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <Button asChild size="sm" className="h-9 px-5">
                          <a href={href} aria-label={`${copy.openSite} ${project.name}`}>
                            {copy.openSite}
                            <ArrowUpRight className="size-3.5" />
                          </a>
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="h-9 px-4"
                        >
                          <a href={project.repo} target="_blank" rel="noreferrer" aria-label={`${copy.viewSource} ${project.name}`}>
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
                      'flex min-w-0 flex-col justify-between overflow-hidden border-t border-border bg-secondary/25 p-6 text-foreground sm:p-8 lg:col-span-7 lg:border-t-0 lg:p-11',
                      reversed ? 'lg:order-1 lg:border-r' : 'lg:border-l',
                    )}
                  >
                    <div className="flex items-center justify-between text-[14px] font-mono text-muted-foreground">
                      <span className="inline-flex items-center gap-2">
                        <span className={cn('size-2', accent.dot)} />
                        {project.label[locale]}
                      </span>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                    </div>

                    <div className="my-7 overflow-hidden border border-[#2A2F3B] bg-[#111318] text-[#F5F5F0] shadow-[0_22px_48px_-40px_rgba(17,19,24,0.65)]">
                      <div className="flex items-center justify-between border-b border-white/10 bg-[#181B22] px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="size-2.5 rounded-full bg-white/15" />
                          <span className="size-2.5 rounded-full bg-white/15" />
                          <span className="size-2.5 rounded-full bg-white/15" />
                        </div>
                        <span className="font-mono text-[15px] text-white/75">
                          {project.preview.title}
                        </span>
                        <span className="w-8" />
                      </div>

                      <TerminalSequence
                        command={highlightedCommands[index]}
                        lines={project.preview.lines}
                        accentClassName={accent.darkText}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-4 font-mono text-[14px] text-muted-foreground">
                      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{project.domain}</span>
                        {project.preview.source ? (
                          <a
                            href={project.preview.source.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 break-all text-[13px] text-foreground/70 underline decoration-foreground/25 underline-offset-4 transition-colors hover:text-foreground"
                          >
                            {project.preview.source.label[locale]}
                            <ArrowUpRight className="size-3 shrink-0" />
                          </a>
                        ) : null}
                      </div>
                      <a
                        href={href}
                        aria-label={`${copy.exploreDocs} ${project.name}`}
                        className="inline-flex items-center gap-1 text-foreground/75 transition-colors hover:text-foreground"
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
      <BlurFade className="mt-10" delay={0.1}>
        <div className="flex flex-col items-start justify-between gap-4 border border-dashed border-foreground/25 bg-card px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[13.5px] font-medium text-foreground/90">{copy.moreTitle}</p>
            <p className="mt-0.5 text-[15px] text-muted-foreground">{copy.moreText}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[15px]">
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
      </BlurFade>
    </Section>
  );
}
