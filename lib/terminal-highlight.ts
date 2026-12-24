import { highlight } from 'fumadocs-core/highlight';
import type { ReactNode } from 'react';

/**
 * Restrained, high-contrast theme tuned for the warm charcoal (#111318)
 * terminal surfaces: paper text, periwinkle commands, muted flags.
 */
const agoreTerminalTheme = {
  name: 'agore-terminal',
  type: 'dark',
  colors: { 'editor.background': '#111318' },
  tokenColors: [
    { scope: ['comment'], settings: { foreground: '#7C8598' } },
    { scope: ['string', 'variable', 'source'], settings: { foreground: '#F5F5F0' } },
    { scope: ['entity.name.command', 'support.function'], settings: { foreground: '#8A8FF0' } },
    { scope: ['keyword', 'keyword.operator'], settings: { foreground: '#68E0B4' } },
    { scope: ['constant.numeric'], settings: { foreground: '#F0B46A' } },
    { scope: ['flag', 'variable.parameter'], settings: { foreground: '#AAB3C2' } },
  ],
};

/**
 * Build-time Shiki highlighting for terminal command lines. Runs entirely on
 * the server: the returned React tree is plain styled spans, so the client
 * ships zero highlighting runtime.
 */
export async function highlightTerminalCommand(code: string): Promise<ReactNode> {
  return highlight(code, {
    lang: 'bash',
    structure: 'inline',
    theme: agoreTerminalTheme,
  } as never);
}
