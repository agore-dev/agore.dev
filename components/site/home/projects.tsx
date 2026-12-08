import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { Section, SectionHeading } from '@/components/site/section-heading';
import { ProjectCard } from '@/components/site/project-card';
import { Button } from '@/components/ui/button';
import { getI18n } from '@/lib/i18n/dictionaries';
import { projects } from '@/lib/projects';
import { siteConfig } from '@/lib/shared';
import { localePath } from '@/lib/i18n/config';

export async function Projects() {
  const { locale, dict } = await getI18n();
  const copy = dict.home.projects;

  return (
    <Section id="projects">
      <SectionHeading
        eyebrow={copy.eyebrow}
        title={
          <>
            {copy.titleBefore}
            <br className="hidden sm:block" />{copy.titleAfter}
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

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => (
          <BlurFade key={project.name} delay={0.04 + i * 0.05}>
            <ProjectCard
              project={project}
              href={localePath(locale, project.path)}
              label={project.label[locale]}
              description={project.description[locale]}
              visitLabel={dict.projectCard.visitSite}
              className="h-full"
            />
          </BlurFade>
        ))}

        <BlurFade delay={0.14}>
          <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border border-dashed border-border bg-background/40 p-6 md:p-7">
            <div className="flex items-start justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl border border-dashed border-border text-muted-foreground">
                <span className="text-lg leading-none">+</span>
              </span>
              <span className="font-mono text-[9px] tracking-[0.15em] text-muted-foreground/50 uppercase">
                {copy.nextLabel}
              </span>
            </div>
            <div>
              <p className="text-[13px] font-medium text-foreground/80">{copy.nextTitle}</p>
              <p className="mt-1.5 max-w-[28ch] text-[12px] leading-relaxed text-muted-foreground">
                {copy.nextText}
              </p>
              <Link
                href={siteConfig.github}
                target="_blank"
                rel="noreferrer"
                className="group mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-foreground/70 transition-colors hover:text-foreground"
              >
                {copy.followGithub}
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </BlurFade>
      </div>
    </Section>
  );
}
