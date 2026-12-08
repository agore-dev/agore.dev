import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Boxes, ExternalLink, LayoutGrid } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProjectCard } from '@/components/site/project-card';
import { isLocale, localePath } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { localizedMetadata } from '@/lib/i18n/metadata';
import { projects } from '@/lib/projects';
import { siteConfig } from '@/lib/shared';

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
    path: '/projects',
    title: dict.projectsPage.metaTitle,
    description: dict.projectsPage.metaDescription,
  });
}

const modelIcons = [ExternalLink, LayoutGrid, Boxes];

export default async function ProjectsPage({ params }: { params: PageParams }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang;
  const dict = getDictionaryFor(locale);
  const copy = dict.projectsPage;

  return (
    <div className="container-page py-14 md:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="h2-display mt-4 md:text-[3.9rem]">
          {copy.titleBefore}
          <br className="hidden sm:block" />{copy.titleAfter}
        </h1>
        <p className="lede mt-5">{copy.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Badge variant="mint">
            {projects.length} {copy.badgeSites}
          </Badge>
          {copy.badges.map((badge) => (
            <Badge key={badge} variant="outline">
              {badge}
            </Badge>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard
            key={project.name}
            project={project}
            href={localePath(locale, project.path)}
            label={project.label[locale]}
            description={project.description[locale]}
            visitLabel={dict.projectCard.visitSite}
            className="h-full"
          />
        ))}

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
      </div>

      <div className="mt-20 border-t border-border pt-14">
        <div className="max-w-2xl">
          <p className="eyebrow">{copy.modelEyebrow}</p>
          <h2 className="h2-display mt-4">{copy.modelTitle}</h2>
          <p className="lede mt-4">{copy.modelDescription}</p>
        </div>
        <div className="mt-8 grid gap-3 md:grid-cols-3">
          {copy.modelItems.map((item, index) => {
            const Icon = modelIcons[index] ?? Boxes;
            return (
              <div key={item.title} className="rounded-2xl border border-border bg-card p-6">
                <Icon className="size-4 text-brand-mint" />
                <h3 className="mt-4 text-[14px] font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-16 flex flex-col items-start justify-between gap-5 rounded-3xl border border-border bg-muted/30 p-7 sm:flex-row sm:items-center md:p-9">
        <div>
          <h2 className="text-[1.2rem] font-semibold">{copy.ctaTitle}</h2>
          <p className="mt-1.5 text-[13px] text-muted-foreground">{copy.ctaText}</p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href={siteConfig.github} target="_blank" rel="noreferrer">
            <ArrowUpRight className="size-4" />
            {copy.githubOrg}
          </Link>
        </Button>
      </div>
    </div>
  );
}
