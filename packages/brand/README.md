# Agore brand kit

Source of truth for the visual identity shared by every Agore site
(agore.dev hub + per-project sites such as skill.agore.dev and
eval.agore.dev). In the monorepo it is consumed as the `@agore/brand`
workspace package — apps import the CSS directly instead of vendoring copies.

## Contents

| Path | Purpose |
| --- | --- |
| `tokens.css` | Brand palette (`--brand-*`), accent-safe ink variants, and the shared font stacks (`--brand-font-display` serif headings 宋体加粗, `--brand-font-sans` body 黑体, `--brand-font-mono`). |
| `typography.css` | Heading rules: all `h1`–`h6` use the serif display face in bold. Works for landing pages and Fumadocs prose alike. |
| `logos/` | Theme-aware lockups (`*-dark.svg` for dark backgrounds, `*-light.svg` for light). The separator line carries the project accent color. |
| `../ui/src/magicui/` | The shared MagicUI set (grid/dot patterns, blur fade, border beam, meteors, number ticker), exported as `@agore/ui/magicui/*`. |

## Accent assignment

| Site | Accent | Primary (dark) | Primary (light) |
| --- | --- | --- | --- |
| agore.dev (hub) | mint + periwinkle | — | — |
| agore-skill | mint `#68e0b4` | `#68e0b4` | `#0b6b4b` |
| agore-eval | periwinkle `#8a8ff0` | `#8a8ff0` | `#5146b8` |

## Fonts

Each site ships these webfonts (fontsource packages):

- `@fontsource-variable/inter` — body (黑体 for Latin)
- `@fontsource-variable/jetbrains-mono` — code
- `@fontsource/noto-serif-sc` (weight 700) — headings (宋体加粗); CJK body text falls back to system heihei fonts

## Usage in an app

```css
/* apps/<app>/app/global.css */
@import 'tailwindcss';
@source '../../../packages/ui/src';   /* shared package classes */
@import '@agore/brand/tokens.css';
@import '@agore/brand/typography.css';
```

Then map the brand vars in the site's `@theme inline` block (`--font-display`,
`--color-brand-*`) and set the project accent on `--primary` / `--ring` for
`:root` and `.dark`. Add the fontsource packages and import them in the root
layout.
