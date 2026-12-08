import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import type { MDXComponents } from 'mdx/types';
import { docsMdxComponents } from '@/components/docs/mdx';
import { TerminalBlock } from '@/components/docs/terminal-block';
import type { Product } from '@/lib/product-config';

/**
 * One MDX component map for the whole site, with the only product-specific
 * difference kept explicit:
 *
 * - `skill` authors rich terminal windows with `<Terminal>` +
 *   `<TerminalLine>`.
 * - `eval` authors transcripts as plain text inside a single `<pre>`, so
 *   `Terminal` maps to `TerminalBlock` and every `img` opens in the zoom
 *   viewer.
 *
 * The blog uses the `skill` flavour; the file is (re)used by both sites.
 */
export function getMDXComponents(
  components?: MDXComponents,
  product: Product = 'skill',
): MDXComponents {
  if (product === 'eval') {
    return docsMdxComponents({
      Terminal: TerminalBlock,
      img: (props) => <ImageZoom {...(props as any)} />,
      ...components,
    });
  }

  return docsMdxComponents(components);
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
