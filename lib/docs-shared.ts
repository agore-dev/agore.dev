import { docsI18n } from './i18n/docs';
import type { Product } from './product-config';

export const ogImageRoute = '/og/docs';

// Works today on a private, untagged repository. Once the repository is
// public and has a tagged release, switch to
// 'go install github.com/agore-dev/agore-skill/cmd/agore-skill@latest'.
export const installCommand =
  'git clone https://github.com/agore-dev/agore-skill && cd agore-skill && go build -o bin/agore-skill ./cmd/agore-skill && export PATH="$PWD/bin:$PATH"';

function localeSegments(page: { slugs: string[]; locale?: string }): string[] {
  return page.locale ? [page.locale, ...page.slugs] : [...page.slugs];
}

/** The per-page markdown URL that `scripts/postbuild-export.mjs` materializes. */
export function getPageMarkdownUrl(page: { url: string }) {
  return page.url + '.md';
}

/**
 * OG image URL for a docs page: `/og/docs/{lang}/{product}/.../image.png`.
 * The route is generated for every page during the static export.
 */
export function getPageImageUrl(
  product: Product,
  page: { slugs: string[]; locale?: string },
) {
  const segments = [product, ...localeSegments(page), 'image.png'];
  return {
    segments,
    url: ogImageRoute + '/' + segments.join('/'),
  };
}

/** Split a catch-all route segment into its locale + product + rest. */
export function splitRouteSegments(segments: string[]) {
  const [lang, ...rest] = segments;
  const locale = (docsI18n.languages as string[]).includes(lang ?? '')
    ? lang
    : docsI18n.defaultLanguage;
  return { locale, segments: rest };
}
