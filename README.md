# agore.dev

The Agore ecosystem hub and the native shadcn registry publisher.

| URL | Content |
| --- | --- |
| `/{lang}` | hub landing page & project showcases |
| `/{lang}/principles` | design principles & brand philosophy |
| `/{lang}/blog/...` | blog |
| `/llms.txt` | LLM index pointing at the product documentation sites |
| `/r/*.json` | public native shadcn registry |
| `https://skill.agore.dev/{lang}/docs/...` | agore-skill documentation |
| `https://eval.agore.dev/{lang}/docs/...` | agore-eval documentation |

Product docs live exclusively on each project's subdomain; `public/_redirects` redirects `/ -> /en` and legacy `/projects` and `/docs` paths to `/#projects`.

## Stack

- Next.js 16 static export (`output: 'export'`)
- Fumadocs MDX for the blog
- Tailwind CSS v4 + shadcn CLI
- pnpm 10, Node 24+

## Commands

```bash
pnpm install
pnpm dev          # local development
pnpm typecheck
pnpm build        # shadcn build -o public/r && next build
pnpm verify       # local static export checks (no network)
pnpm health       # scheduled live health checks (needs network)
```

`pnpm build` publishes the registry JSON to `public/r/` and exports the site to
`out/`, so every item is served at `https://agore.dev/r/<name>.json`.

## Layout

| Path | Purpose |
| --- | --- |
| `app/[lang]/` | localized hub pages, principles, blog |
| `components/agore/` | shared registry sources (header, footer, mark, mermaid, live terminal) |
| `styles/agore-tokens.css` | single-source brand + semantic tokens |
| `registry.json` | native shadcn registry manifest |
| `scripts/verify-export.mjs` | offline export assertions |
| `scripts/health-check.mjs` | scheduled live assertions |
| `docs/shadcn-registry.md` | registry maintenance notes |

## Shared shadcn registry

The shared UI sources live directly in `components/agore/` and
`styles/agore-tokens.css`; there is no internal mirror. `registry.json` points
at those real paths and publishes seven entries:

- `agore-tokens`, `agore-mark`, `agore-header`, `agore-footer`, `agore-mermaid`,
  `agore-live-terminal`
- `agore-shell` — composite entry depending on the six items above

Consumer sites use the standard CLI with `@agore` registered in
`components.json`:

```bash
pnpm dlx shadcn@latest add @agore/agore-shell --overwrite
```

See `docs/shadcn-registry.md` and `docs/runbook.md` for maintenance steps.
