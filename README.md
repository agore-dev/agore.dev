# agore.dev

The Agore hub: one Next.js app, one static export. Product documentation lives
on its own origins, so this repository contains only the hub, the shared UI
sources, the blog and the public shadcn registry.

| URL | Content |
| --- | --- |
| `/{lang}` | ecosystem hub |
| `/{lang}/projects` | projects directory |
| `/{lang}/blog/...` | blog |
| `/{lang}/docs` | documentation chooser (links to the product sites) |
| `/llms.txt` | LLM index pointing at the three sites |
| `/r/*.json` | public shadcn registry (mutable channel) |
| `/r/v1/*.json` | public shadcn registry (immutable v1 channel) |
| `https://skill.agore.dev/{lang}/docs/...` | agore-skill documentation |
| `https://eval.agore.dev/{lang}/docs/...` | agore-eval documentation |

Every canonical hub page has a canonical URL, `en`/`zh` hreflang and an entry
in `sitemap.xml`. There are no legacy docs routes; the old `/{lang}/skill` and
`/{lang}/eval` paths do not exist. The only redirect is `/ -> /en`, declared in
`public/_redirects` for Cloudflare Pages.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static export to out/
pnpm typecheck
```

Node 24+ and pnpm 10 are required. For an isolated install (CI, clean room):

```bash
pnpm install --config.node-linker=isolated
```

## Layout

```
app/                      hub routes, registry endpoints and static export
components/               UI primitives, brand and shared docs components
content/blog/             blog posts (en, zh)
lib/                      i18n, blog loader, projects, registry adapter
public/                   brand images and the Cloudflare Pages redirect
registry/                 shadcn registry manifest and shared component sources
```

`registry/` is intentionally excluded from `tsconfig.json`: those files import
consumer-side aliases such as `@/components/ui/agore-mark` and are typechecked
where they are installed, not in the hub.

## Deploy

`output: 'export'` writes a fully static site to `out/`. Cloudflare Pages builds
the repository root with `pnpm build` and serves `out/`.
