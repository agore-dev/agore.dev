import { llms, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { docsI18n } from './i18n/docs';
import type { Product } from './product-config';

const skillCollection = defineDocs({
  dir: 'content/skill',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

const evalCollection = defineDocs({
  dir: 'content/eval',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export const skillSource = loader({
  baseUrl: '/skill/docs',
  source: skillCollection.toFumadocsSource(),
  i18n: docsI18n,
  plugins: [lucideIconsPlugin()],
});

export const evalSource = loader({
  baseUrl: '/eval/docs',
  source: evalCollection.toFumadocsSource(),
  i18n: docsI18n,
  plugins: [lucideIconsPlugin()],
});

const sources = { skill: skillSource, eval: evalSource } as const;

export function getDocsSource(product: Product) {
  return sources[product];
}

function createLlms(product: Product) {
  return llms(sources[product], {
    renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
  });
}

export const docsLlms = {
  skill: createLlms('skill'),
  eval: createLlms('eval'),
} as const;

export type DocsSource = (typeof sources)[Product];
