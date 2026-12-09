import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Immutable token artifact: `/tokens/v2.css`.
 *
 * It is composed from the same files the hub imports, so the published CSS
 * cannot drift from the site palette:
 *
 *   tokens/core.css      core semantic tokens (`--background`, `--primary`, ...)
 *   app/tokens.css       Agore brand kit (`--brand-*`)
 *   app/typography.css   display-heading typography
 *   this file            `--agore-*` namespaced defaults
 *
 * The digest is over the exact bytes served at both `/tokens/v2.css` and the
 * content-addressed `/tokens/v2.<sha256>.css`, so consumers can lock it.
 */

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8').trim();

const agoreDefaults = `/* Namespaced defaults. Core tokens above remain owned by the consumer. */
:root {
  --agore-mint: #68e0b4;
  --agore-mint-ink: #0b6b4b;
  --agore-mint-foreground: #06251a;
  --agore-periwinkle: #8a8ff0;
  --agore-periwinkle-ink: #5146b8;
  --agore-ink: #152d4f;
  --agore-surface: #fbfcff;
  --agore-primary-soft: #e7fbf3;
}

.dark {
  --agore-surface: #0b1017;
  --agore-primary-soft: #16342c;
}`;

const source = [
  '/*! Agore tokens v2 — immutable static CSS. Do not edit a vendored copy. */',
  read('tokens/core.css'),
  read('app/tokens.css'),
  agoreDefaults,
  read('app/typography.css'),
].join('\n\n');

const css = `${source}\n`;
const sha256 = createHash('sha256').update(css, 'utf8').digest('hex');

export const tokensV2 = {
  version: 'v2',
  css,
  sha256,
  mutable: '/tokens/v2.css',
  immutable: `/tokens/v2.${sha256}.css`,
  manifest: '/tokens/v2.json',
  docs: 'https://agore.dev/tokens/v2.css',
} as const;

export const tokensV2Files = [
  'v2.css',
  `v2.${tokensV2.sha256}.css`,
  'v2.json',
] as const;
