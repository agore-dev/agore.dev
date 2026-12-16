import Link from 'next/link';
import { ArrowRight, Boxes } from 'lucide-react';
import { SiteHeader } from '@/components/site/site-header';
import { AgoreFooter } from '@/components/agore/agore-footer';
import { hubFooterProps } from '@/lib/footer';
import { Button } from '@/components/ui/button';
import { AgoreMark } from '@/components/agore/agore-mark';
import { localePath } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/dictionaries';
import { projects, projectUrl } from '@/lib/projects';
import { siteConfig } from '@/lib/shared';
import { Providers } from '@/app/providers';

export default async function NotFound() {
  const { locale, dict } = await getI18n();
  const copy = dict.notFound;

  return (
    <Providers>
    <>
      <SiteHeader dict={{ nav: dict.nav, language: dict.language, theme: dict.theme }} />
      <main className="flex flex-1 items-center justify-center px-5 py-24">
        <div className="mx-auto max-w-lg text-center">
          <AgoreMark className="mx-auto size-16 opacity-70" />
          <p className="eyebrow mt-8 justify-center">{copy.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] md:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy.description}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Button asChild className="rounded-full">
              <Link href={`${localePath(locale)}#projects`}>
                <Boxes className="size-4" /> {copy.browseProjects}
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href={localePath(locale, '/principles')}>
                {copy.principles} <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[11px] text-muted-foreground">
            {projects.map((project) => (
              <Link
                key={project.name}
                href={projectUrl(locale, project)}
                className="hover:text-foreground"
              >
                {project.domain}
              </Link>
            ))}
            <Link href={localePath(locale, '/blog')} className="hover:text-foreground">
              {copy.blog}
            </Link>
            <Link
              href={siteConfig.github}
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              {copy.github}
            </Link>
          </div>
        </div>
      </main>
      <AgoreFooter {...hubFooterProps(dict, locale)} />
    </>
    </Providers>
  );
}
