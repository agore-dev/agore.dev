import defaultMdxComponents from 'fumadocs-ui/mdx';
import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { TypeTable } from 'fumadocs-ui/components/type-table';
import type { MDXComponents } from 'mdx/types';
import { ApiKeySetup } from './api-key-setup';
import { CommandTabs } from './command-tabs';
import { FileTree, FileTreeFile, FileTreeFolder } from './file-tree';
import { Mermaid } from './mermaid';
import { Terminal, TerminalLine } from './terminal';
import { TuiKeymap } from './tui-keymap';
import { VhsDemo } from './vhs-demo';

/**
 * MDX component map shared by the docs apps.
 *
 * The map is the union of what the skill and eval sites register, so each app
 * only has to declare its own overrides:
 *
 * - `skill`: no overrides.
 * - `eval`: `Terminal` → `TerminalBlock` and `img` → `ImageZoom`.
 *
 * `Terminal` and `TerminalBlock` are deliberately separate: the skill version
 * is a window with `<TerminalLine>` children, while the eval version renders
 * authored text inside a single `<pre>`.
 */
export function docsMdxComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    // Content components — usable from any page without imports.
    Mermaid,
    FileTree,
    // MDX resolves dotted tags (`<FileTree.File>`) through separate map keys.
    'FileTree.File': FileTreeFile,
    'FileTree.Folder': FileTreeFolder,
    Terminal,
    TerminalLine,
    CommandTabs,
    VhsDemo,
    ApiKeySetup,
    TuiKeymap,
    // Fumadocs built-ins re-exported so pages never import from the package.
    File,
    Files,
    Folder,
    ImageZoom,
    Step,
    Steps,
    Tab,
    Tabs,
    TypeTable,
    ...components,
  } satisfies MDXComponents;
}
