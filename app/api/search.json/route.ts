import { createFromSource } from 'fumadocs-core/search/server';
import { getDocsSource } from '@/lib/sources';

export const dynamic = 'force-static';

const skill = getDocsSource('skill');
const evaluation = getDocsSource('eval');

/**
 * Static export has no server: the whole search database is written to one
 * JSON file at build time. Both product sources are merged into a single
 * loader so the client searches skills and evals together, and result URLs
 * already carry the `/{lang}/{product}/docs` prefix.
 */
const combined = {
  ...skill,
  getPages: (locale?: string) => [
    ...skill.getPages(locale),
    ...evaluation.getPages(locale),
  ],
  getPageTree: (locale?: string) => ({
    type: 'root' as const,
    name: '',
    children: [skill, evaluation].flatMap((source) =>
      source.getPages(locale).map((page) => ({
        type: 'page' as const,
        name: page.data.title,
        url: page.url,
        description: page.data.description,
      })),
    ),
  }),
};

const search = createFromSource(combined as unknown as typeof skill);

export async function GET() {
  return search.staticGET();
}
