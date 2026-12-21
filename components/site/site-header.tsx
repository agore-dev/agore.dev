'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { GitHubIcon } from '@/components/brand/social-icons';
import { Button } from '@/components/ui/button';
import { projects, projectUrl } from '@/lib/projects';
import { getLocaleFromPath, localePath, locales, localeShortLabels, stripLocale, swapLocalePath } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/en';
import { siteConfig } from '@/lib/shared';
import { AgoreHeader } from '@/components/agore/agore-header';
import { AgoreLanguageSwitcher } from '@/components/agore/agore-language-switcher';
import { AgoreThemeToggle } from '@/components/agore/agore-theme-toggle';

type HeaderDict = Pick<Dictionary, 'nav' | 'language' | 'theme'>;

/** Hub binding for the shared, props-driven Agore header. */
export function SiteHeader({ dict }: { dict: HeaderDict }) {
  const pathname = usePathname();
  const locale = getLocaleFromPath(pathname);
  const currentPath = stripLocale(pathname);

  const navItems = [
    { label: dict.nav.principles, href: localePath(locale, '/principles') },
    { label: dict.nav.brand, href: localePath(locale, '/brand') },
    { label: dict.nav.blog, href: localePath(locale, '/blog') },
  ].map((item) => {
    const target = stripLocale(item.href);
    return {
      ...item,
      active: currentPath === target || currentPath.startsWith(`${target}/`),
    };
  });

  return (
    <AgoreHeader
      homeHref={localePath(locale)}
      navLabel={dict.nav.main}
      navItems={navItems}
      menuLabel={dict.nav.openMenu}
      actions={
        <>
          <Link
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
            aria-label={dict.nav.github}
            className="hidden size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            <GitHubIcon className="size-[17px]" />
          </Link>
          <AgoreLanguageSwitcher
            ariaLabel={dict.language.switch}
            items={locales.map((l) => ({
              value: l,
              label: localeShortLabels[l],
              href: swapLocalePath(pathname, l),
              active: l === locale,
            }))}
            onSelect={(value) => {
              document.cookie = `NEXT_LOCALE=${value};path=/;max-age=31536000;samesite=lax`;
            }}
          />
          <AgoreThemeToggle labels={dict.theme} />
        </>
      }
      cta={
        <Button asChild size="sm" className="hidden h-8 rounded-full px-4 sm:inline-flex">
          <Link href={`${localePath(locale)}#projects`}>
            {dict.nav.viewProjects}
            <ArrowUpRight className="size-3.5" />
          </Link>
        </Button>
      }
      mobileFooter={
        <>
          <Button asChild className="w-full" size="lg">
            <Link href={`${localePath(locale)}#projects`}>{dict.nav.exploreProjects}</Link>
          </Button>
          <div className="mt-3 flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <Link
              href={siteConfig.github}
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              {dict.nav.github}
            </Link>
            <Link href={localePath(locale, '/principles')} className="hover:text-foreground">
              {dict.nav.principles}
            </Link>
            <Link href={localePath(locale, '/brand')} className="hover:text-foreground">
              {dict.nav.brand}
            </Link>
            <Link href={localePath(locale, '/blog')} className="hover:text-foreground">
              {dict.nav.blog}
            </Link>
          </div>
        </>
      }
    >
      <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {dict.nav.projectSites}
      </p>
      {projects.map((project) => (
        <Link
          key={project.name}
          href={projectUrl(locale, project)}
          className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted"
        >
          <project.icon className="mt-0.5 size-4 text-brand-mint" />
          <span className="min-w-0">
            <span className="block text-sm font-medium">{project.name}</span>
            <span className="block font-mono text-[10px] text-muted-foreground">
              {project.domain}
            </span>
          </span>
          <ArrowUpRight className="ml-auto mt-0.5 size-3.5 text-muted-foreground/50" />
        </Link>
      ))}
    </AgoreHeader>
  );
}
