# agore.dev

One Next.js app, one static export. The hub, both product landing pages and
all product documentation live on a single origin:

| URL | Content |
| --- | --- |
| `/{lang}` | ecosystem hub |
| `/{lang}/projects` | projects directory |
| `/{lang}/blog/...` | blog |
| `/{lang}/docs` | documentation chooser |
| `/{lang}/skill` | agore-skill landing page |
| `/{lang}/skill/docs/...` | agore-skill documentation |
| `/{lang}/eval` | agore-eval landing page |
| `/{lang}/eval/docs/...` | agore-eval documentation |
| `/llms.txt` | four-entry LLM index |
| `/{lang}/{product}/llms.txt` | per-language page list |
| `/{lang}/{product}/docs/....md` | per-page markdown |
| `/{lang}/{product}/api/search.json` | per-product, per-language search shard |
| `/{lang}/{product}/docs/...` | canonical documentation page |

Every canonical page has a canonical URL, `en`/`zh` hreflang and an entry in
`sitemap.xml`. There are no legacy routes; the only redirect is `/ -> /en`,
declared in `public/_redirects` for Cloudflare Pages.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static export to out/
pnpm typecheck
```

Node 24+ and pnpm 10 are required.

## Layout

```
app/                      routes and static export endpoints
components/               UI primitives, docs components, landing pages
content/blog/             blog posts (en, zh)
content/skill/{en,zh}/    agore-skill docs (plain files, in-repo)
content/eval/{en,zh}/     agore-eval docs (plain files, in-repo)
lib/                      i18n, fumadocs sources, product config
public/                   images, demos and eval docs assets
scripts/postbuild-export.mjs  materializes per-page .md files after export
```

The eval docs currently ship Chinese only; English eval URLs are generated
from that source through Fumadocs' `fallbackLanguage`, so every eval page
exists under both `/en/` and `/zh/`.

## Deploy

`output: 'export'` writes a fully static site to `out/`. Point a static host
(Cloudflare Pages) at the repository root with build command `pnpm build` and
output directory `out`.
