import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AgoreLogo } from '@/components/brand/logo';
import { GitHubIcon, XIcon } from '@/components/brand/social-icons';
import type { Locale } from '@/lib/i18n/config';
import { localePath } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/en';
import { projects, projectUrl } from '@/lib/projects';
import { siteConfig } from '@/lib/shared';

export function SiteFooter({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const columns = [
    {
      title: dict.footer.projects,
      links: [
        ...projects.map((project) => ({
          text: project.name,
          href: projectUrl(locale, project),
          external: true,
        })),
        { text: dict.footer.githubOrg, href: siteConfig.github, external: true },
      ],
    },
    {
      title: dict.footer.ecosystem,
      links: [
        { text: dict.footer.principles, href: localePath(locale, '/principles') },
        { text: dict.footer.faq, href: `${localePath(locale)}#faq` },
        {
          text: dict.footer.license,
          href: 'https://www.apache.org/licenses/LICENSE-2.0',
          external: true,
        },
      ],
    },
    {
      title: dict.footer.writing,
      links: [
        { text: dict.footer.blog, href: localePath(locale, '/blog') },
        { text: dict.footer.rss, href: localePath(locale, '/blog/rss.xml') },
      ],
    },
    {
      title: dict.footer.community,
      links: [
        { text: dict.footer.github, href: siteConfig.github, external: true },
        { text: dict.footer.x, href: siteConfig.x, external: true },
        { text: dict.footer.contribute, href: siteConfig.github, external: true },
      ],
    },
  ];

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-border bg-muted/25">
      <div className="container-page py-14 md:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_2fr]">
          <div className="max-w-sm">
            <AgoreLogo href={localePath(locale)} />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {dict.footer.description}
            </p>
            <div className="mt-5 flex items-center gap-2">
              <Link
                href={siteConfig.github}
                target="_blank"
                rel="noreferrer"
                aria-label={dict.footer.github}
                className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
              >
                <GitHubIcon className="size-4" />
              </Link>
              <Link
                href={siteConfig.x}
                target="_blank"
                rel="noreferrer"
                aria-label={dict.footer.x}
                className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
              >
                <XIcon className="size-3.5" />
              </Link>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-brand-mint shadow-[0_0_8px_var(--brand-mint)]" />
              {dict.footer.apache}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.text}`}>
                      <Link
                        href={link.href}
                        {...('external' in link && link.external
                          ? { target: '_blank', rel: 'noreferrer' }
                          : {})}
                        className="group inline-flex items-center gap-1 text-[13px] text-foreground/70 transition-colors hover:text-foreground"
                      >
                        {link.text}
                        {'external' in link && link.external && (
                          <ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-50" />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-border pt-6 text-[12px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Agore. {dict.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={`${localePath(locale)}#projects`} className="hover:text-foreground">
              {dict.footer.projects}
            </Link>
            <Link href={localePath(locale, '/principles')} className="hover:text-foreground">
              {dict.footer.principles}
            </Link>
            <Link href={localePath(locale, '/blog')} className="hover:text-foreground">
              {dict.footer.blog}
            </Link>
            <Link href={localePath(locale, '/blog/rss.xml')} className="hover:text-foreground">
              {dict.footer.rss}
            </Link>
            <Link
              href={siteConfig.github}
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              {dict.footer.github}
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-brand-mint" />
              {dict.footer.builtInOpen}
            </span>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none container-page select-none">
        <span className="-mb-[0.18em] block translate-y-[0.14em] text-[clamp(6rem,20vw,17rem)] leading-[0.72] font-semibold tracking-[-0.075em] text-foreground/[0.045]">
          agore
        </span>
      </div>
    </footer>
  );
}
