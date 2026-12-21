# Native shadcn registry

Agore publishes its shared UI with the standard shadcn registry format. There
is no custom HTTP registry, no frozen v1/v2 channel, no token hash endpoint and
no lockfile based verification.

## Sources

- `components/agore/*.tsx` — the real components imported by this site
- `styles/agore-tokens.css` — hex tokens, typography, `.container-page`,
  `.sticky-nav`
- `registry.json` — manifest pointing directly at those paths
- `public/brand/agore-symbol*.svg` and `public/app-icon.svg` — the official symbol assets
- `registry/agore-projects.json` — stable project identities, localized slogans and canonical links
- `public/brand/*.svg` — generated brand symbols and product lockups
- `scripts/generate-brand-assets.mjs` — single generator for the shared symbol and product lockups

Brand SVGs are tightly cropped to their painted content instead of carrying built-in clear space. Apply clear space in the consuming layout. Every project references the same light or dark `agore-symbol` asset; only the lockups differ. Lettering is exported as paths, so rendering does not depend on an installed font. Light lockups use `#1A1D24` text and dark lockups use `#F7F7F2` text so SVG references remain readable in both themes. Registry installation preserves the canonical `agore-*.svg` filenames used by the project directory.

## Items

| Item | Purpose |
| --- | --- |
| `agore-tokens` | tokens and layout classes |
| `agore-mark` | logo mark + public symbol assets |
| `agore-brand` | framework-neutral SVG logos + stable project directory |
| `agore-logo` | theme-aware lockup component + public lockups and mark dependencies |
| `agore-header` | header + language switcher + theme toggle |
| `agore-footer` | shared footer |
| `agore-mermaid` | theme-aware Mermaid renderer (`securityLevel: 'strict'`) |
| `agore-live-terminal` | looping CSS terminal card |
| `agore-shell` | composite dependency installing tokens, brand assets, components and visuals |

## Build and publish

```bash
pnpm build   # shadcn build -o public/r && next build
```

`public/r/*.json` is generated during every build and copied into `out/r/` by
the static export. `scripts/verify-export.mjs` checks the files exist and are
valid JSON.

## Update consumers

In each docs site, register the namespace in `components.json`:

```json
{
  "registries": {
    "@agore": "https://agore.dev/r/{name}.json"
  }
}
```

Then install the shell:

```bash
pnpm dlx shadcn@latest add @agore/agore-shell --overwrite
```

Review `git diff`, then commit. Each docs site stays self-contained and builds
offline; CI never contacts `agore.dev` to verify installed files.
