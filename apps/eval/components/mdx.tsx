import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import type { MDXComponents } from 'mdx/types';
import { docsMdxComponents } from '@agore/docs/mdx';
import { TerminalBlock } from '@agore/docs/terminal-block';

export function getMDXComponents(components?: MDXComponents) {
  return docsMdxComponents({
    // The eval site authors terminal transcripts as plain text; the richer
    // window/line component belongs to the skill site.
    Terminal: TerminalBlock,
    img: (props) => <ImageZoom {...(props as any)} />,
    ...components,
  });
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
