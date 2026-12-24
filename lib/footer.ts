import type { AgoreFooterProps } from '@/components/agore/agore-footer';
import type { Locale } from '@/lib/i18n/config';
import { localePath } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/en';
import { projects, projectDisplayName, projectUrl } from '@/lib/projects';
import { siteConfig } from '@/lib/shared';

/** Build the shared footer link model from the hub dictionary. */
export function hubFooterProps(dict: Dictionary, locale: Locale): AgoreFooterProps {
  const columns: NonNullable<AgoreFooterProps['columns']> = [
    {
      title: dict.footer.projects,
      links: [
        ...projects.map((project) => ({
          label: projectDisplayName[project.name] ?? project.name,
          href: projectUrl(locale, project),
          external: true,
        })),
        { label: dict.footer.githubOrg, href: siteConfig.github, external: true },
      ],
    },
    {
      title: dict.footer.ecosystem,
      links: [
        { label: dict.nav.about, href: localePath(locale, '/about') },
        { label: dict.footer.principles, href: localePath(locale, '/principles') },
        { label: dict.nav.brand, href: localePath(locale, '/brand') },
        { label: dict.footer.faq, href: `${localePath(locale)}#faq` },
        {
          label: dict.footer.license,
          href: 'https://www.apache.org/licenses/LICENSE-2.0',
          external: true,
        },
      ],
    },
    {
      title: dict.footer.community,
      links: [
        { label: dict.footer.github, href: siteConfig.github, external: true },
        { label: dict.footer.x, href: siteConfig.x, external: true },
        { label: dict.footer.discord, href: siteConfig.discord, external: true },
        { label: dict.footer.contribute, href: siteConfig.github, external: true },
      ],
    },
  ];

  return {
    productName: 'Agore',
    description: dict.footer.description,
    homeHref: localePath(locale),
    homeLabel: dict.nav.home,
    note: `${dict.footer.apache} · ${dict.footer.builtInOpen}`,
    columns,
  };
}
