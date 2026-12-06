'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu } from 'lucide-react';
import { AgoreLogo } from '@/components/brand/logo';
import { GitHubIcon } from '@/components/brand/social-icons';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { LanguageSwitcher } from './language-switcher';
import { ThemeToggle } from './theme-toggle';
import { projects } from '@/lib/projects';
import {
  getLocaleFromPath,
  localePath,
  stripLocale,
} from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/en';
import { siteConfig } from '@/lib/shared';
import { cn } from '@/lib/utils';

type HeaderDict = Pick<Dictionary, 'nav' | 'language' | 'theme'>;

export function SiteHeader({ dict }: { dict: HeaderDict }) {
  const pathname = usePathname();
  const locale = getLocaleFromPath(pathname);
  const currentPath = stripLocale(pathname);
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const navLinks = [
    { text: dict.nav.projects, href: localePath(locale, '/projects') },
    { text: dict.nav.blog, href: localePath(locale, '/blog') },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300',
        scrolled ? 'sticky-nav border-border/80' : 'border-transparent bg-background/0',
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-7">
          <AgoreLogo href={localePath(locale)} />
          <nav className="hidden items-center gap-1 md:flex" aria-label={dict.nav.main}>
            {navLinks.map((link) => {
              const target = stripLocale(link.href);
              const active = currentPath === target || currentPath.startsWith(`${target}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[0.8125rem] font-medium transition-colors',
                    active
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                >
                  {link.text}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
            aria-label={dict.nav.github}
            className="hidden size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            <GitHubIcon className="size-[17px]" />
          </Link>
          <LanguageSwitcher label={dict.language.switch} />
          <ThemeToggle labels={dict.theme} />
          <Button asChild size="sm" className="hidden h-8 rounded-full px-4 sm:inline-flex">
            <Link href={localePath(locale, '/projects')}>
              {dict.nav.viewProjects}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="md:hidden"
                aria-label={dict.nav.openMenu}
              >
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86%] p-0">
              <SheetHeader className="border-b">
                <SheetTitle>
                  <AgoreLogo href={localePath(locale)} />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted"
                  >
                    {link.text}
                  </Link>
                ))}
              </div>
              <div className="mx-4 mt-2 border-t pt-4">
                <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {dict.nav.projectSites}
                </p>
                {projects.map((project) => (
                  <Link
                    key={project.name}
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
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
              </div>
              <div className="mt-auto border-t p-4">
                <Button asChild className="w-full" size="lg">
                  <Link href={localePath(locale, '/projects')}>{dict.nav.exploreProjects}</Link>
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
                  <Link href={localePath(locale, '/blog')} className="hover:text-foreground">
                    {dict.nav.blog}
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
