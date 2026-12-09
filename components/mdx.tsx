import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';

/**
 * Minimal MDX map for the hub.
 *
 * Product documentation lives on skill.agore.dev and eval.agore.dev now, so
 * the hub only renders blog posts, which use standard Markdown. The richer
 * docs map stays available in `components/docs` for the registry consumers.
 */
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    ...components,
  };
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
