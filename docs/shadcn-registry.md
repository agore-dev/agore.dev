# Native shadcn registry

Agore publishes its shared UI with the standard shadcn registry format. There
is no custom HTTP registry, no frozen v1/v2 channel, no token hash endpoint and
no lockfile based verification.

## Sources

- `components/agore/*.tsx` — the real components imported by this site
- `styles/agore-tokens.css` — hex tokens, typography, `.container-page`,
  `.sticky-nav`
- `registry.json` — manifest pointing directly at those paths
- `public/symbol.svg` and `public/app-icon.svg` — the official logo assets
- `registry/agore-projects.json` — stable project identities, localized slogans and canonical links
- `public/brand/*.svg` — generated brand symbols and product lockups
- `scripts/generate-brand-assets.mjs` — single generator for the shared symbol and product lockups

All brand assets use a 150-unit-high canvas with 25 units of clear space. Every project references the same `agore-symbol.svg`; only the lockups differ. Uppercase `AGORE` uses bold lettering, product names use medium lettering, and the divider matches cap height. Light lockups use `#1A1D24` text and dark lockups use `#F7F7F2` text so SVG references remain readable in both themes.

## Items

| Item | Purpose |
| --- | --- |
| `agore-tokens` | tokens and layout classes |
| `agore-mark` | logo mark |
| `agore-brand` | official SVG logos + stable project directory |
| `agore-header` | header + language switcher + theme toggle |
| `agore-footer` | shared footer |
| `agore-mermaid` | theme-aware Mermaid renderer (`securityLevel: 'strict'`) |
| `agore-live-terminal` | looping CSS terminal card |
| `agore-shell` | composite dependency installing all six |

## Build and publish

```bash
pnpm build   # shadcn build -o public/r && next build
```

`public/r/*.json` is generated during every build and copied into `out/r/` by
the static export. `scripts/verify-export.mjs` checks the files exist and are
valid JSON.

## Update consumers

In each docs site:

```bash
pnpm dlx shadcn@latest add @agore/agore-shell --overwrite
```

Review `git diff`, then commit. Each docs site stays self-contained and builds
offline; CI never contacts `agore.dev` to verify installed files.
