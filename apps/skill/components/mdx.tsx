import { docsMdxComponents } from '@agore/docs/mdx';

export const getMDXComponents = docsMdxComponents;
export const useMDXComponents = docsMdxComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof docsMdxComponents>;
}
