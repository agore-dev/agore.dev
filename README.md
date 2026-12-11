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
| `/r/*.json` | public shadcn registry (mutable channel, currently v2) |
| `/r/v1/*.json` | frozen v1 channel |
| `/r/v2/*.json` | current v2 channel |
| `/tokens/v2.css` | immutable static tokens + typography CSS |
| `https://skill.agore.dev/{lang}/docs/...` | agore-skill documentation |
| `https://eval.agore.dev/{lang}/docs/...` | agore-eval documentation |

Every canonical hub page has a canonical URL, `en`/`zh` hreflang and an entry
in `sitemap.xml` (10 URLs). There are no legacy docs routes; the old
`/{lang}/skill` and `/{lang}/eval` paths do not exist. The only redirect is
`/ -> /en`, declared in `public/_redirects` for Cloudflare Pages.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # registry validation + static export to out/
pnpm typecheck
```

Node 22+ and pnpm 10 are required. `.nvmrc` pins **Node 22**, matching the
Cloudflare Pages build image (Node 22 / pnpm 10). The local machine may run
Node 24; both are supported, but an isolated install is the contract:

```bash
pnpm install --frozen-lockfile --config.node-linker=isolated
```

`registry/` is typechecked with the hub: published files import consumer-side
aliases such as `@/components/ui/agore-mark`, which resolve to the hub mirrors.
`scripts/registry-validate.mjs` additionally checks the manifests, targets,
colours and frozen v1 checksums.

## Layout and responsibilities

```
app/                      hub routes, registry endpoints, tokens endpoint
components/
  brand/                  Agore mark, social icons (hub-owned)
  ui/                     hub primitives + mirrors of published ui files
  magicui/                animation primitives actually used by the hub
  site/                   hub shell, landing/home sections, footer
  mdx.tsx                 minimal MDX map for blog content
content/blog/             blog posts (en, zh)
lib/                      i18n, blog loader, projects, registry adapter, tokens
public/                   brand images and the Cloudflare Pages redirect
registry/                 shadcn manifests and published component sources
  registry.json           current manifest (v2) = mutable /r/ channel
  v1/registry.json        frozen v1 manifest
  v1/files.sha256         v1 immutability checksums
tokens/core.css           core semantic tokens shared by the hub and /tokens/v2.css
scripts/                  publish validation, install/check, crawler, health
```

There is one deliberate mirror rule:

| Published source | Hub mirror | Why |
| --- | --- | --- |
| `registry/agore-mark/agore-mark.tsx` | `components/ui/agore-mark.tsx` | the hub header renders the same mark |
| `registry/agore-header/agore-header.tsx` | `components/site/agore-header.tsx` | the hub shell consumes the props-driven header |

Both pairs are byte-identical. `scripts/registry-validate.mjs` runs on every
build; if a mirror drifts, one copy must be updated deliberately. Other
published items (`agore-footer`, `agore-status-card`, `agore-button`,
`agore-input`, `agore-tokens`, `agore-diagram-renderer`) have no hub mirror because the hub does not
render them.

## Registry v2

`/r/v1` is frozen. v1 files and their manifest checksums are verified on every
build; a v1 change is a build failure, not a deploy. v2 is the current,
props-driven public surface:

| Item | Type | Landing path | Dependencies |
| --- | --- | --- | --- |
| `agore-mark` | `registry:ui` | `components/ui/agore-mark.tsx` | none |
| `agore-tokens` | `registry:theme` | CSS variables | `--agore-*` only |
| `agore-footer` | `registry:component` | `components/agore-footer.tsx` | `agore-mark` |
| `agore-status-card` | `registry:component` | `components/agore-status-card.tsx` | `agore-mark`, Radix Slot, lucide |
| `agore-header` | `registry:component` | `components/agore-header.tsx` | `agore-mark`, lucide |
| `agore-button` | `registry:ui` | `components/ui/agore-button.tsx` | Radix Slot, CVA |
| `agore-input` | `registry:ui` | `components/ui/agore-input.tsx` | none |
| `agore-diagram-renderer` | `registry:lib` | `scripts/lib/diagram-renderer.mjs` | none |

Rules enforced by `scripts/registry-validate.mjs`:

- every v2 file declares an explicit `target`;
- v2 components contain no hard-coded colours (`#hex`, `rgb()`, `hsl()`,
  `oklch()`);
- `agore-tokens` publishes only `--agore-*` variables. Core tokens
  (`--primary`, `--background`, `--border`, ...) are owned by the consumer;
- `registryDependencies` are absolute `https://agore.dev/r/...` URLs;
- `shadcn build` succeeds for both manifests and its inlined `content` matches
  the source files byte for byte.

```bash
pnpm registry:validate     # also runs inside pnpm build
```

## Tokens and typography (static CSS, no npm)

`/tokens/v2.css` is generated from `tokens/core.css`, `app/tokens.css`,
`app/typography.css` and the `--agore-*` defaults. It is served twice:

- `/tokens/v2.css` — stable pointer;
- `/tokens/v2.<sha256>.css` — immutable, content-addressed file;
- `/tokens/v2.json` — `{ sha256, mutable, immutable, docs }`.

Consume it without npm:

```html
<link rel="stylesheet" href="https://agore.dev/tokens/v2.css" />
```

or, from CSS:

```css
@import url('https://agore.dev/tokens/v2.css');
```

For a pinned build, read `/tokens/v2.json`, record its `sha256` and use the
`immutable` URL. `scripts/registry-check.mjs` verifies an optional lock entry:

```json
{
  "tokens": {
    "url": "https://agore.dev/tokens/v2.css",
    "sha256": "<sha256 from /tokens/v2.json>",
    "path": "styles/agore-tokens.css"
  }
}
```

With `path`, `registry-install.mjs` also writes the CSS locally for a fully
offline build; without it, the script only verifies the digest.

## Install and drift checks

Both scripts are dependency-free Node 22 scripts. They read the lock, fetch
the locked item URLs and **never call `ui.shadcn.com`**, so they work in an
offline or restricted CI.

```bash
# install exactly what the lock pins
node scripts/registry-install.mjs --lock registry.lock.json --root .

# preview without writing
node scripts/registry-install.mjs --dry-run

# compare upstream + local files against the lock
node scripts/registry-check.mjs --lock registry.lock.json --root .

# accept reviewed upstream changes into the lock
node scripts/registry-check.mjs --update
```

Lock shape (the two product sites already use it):

```json
{
  "registry": "https://agore.dev/r/v2",
  "installedAt": "2026-12-09",
  "items": [
    {
      "name": "agore-header",
      "url": "https://agore.dev/r/v2/agore-header.json",
      "files": [
        {
          "path": "components/agore-header.tsx",
          "sha256": "<sha256 of the published file content>"
        }
      ]
    },
    {
      "name": "agore-tokens",
      "url": "https://agore.dev/r/v2/agore-tokens.json",
      "files": [],
      "cssVars": ["--agore-mint", "--agore-periwinkle", "--agore-ink"]
    }
  ]
}
```

`registry-check.mjs` prints three lines per file (`upstream`, `lock`, `local`)
and exits 1 on any mismatch. Its exit code is safe to use directly in CI.

The repository root also has a **hub self-lock** (`registry.lock.json`) whose
`files[].path` entries point at the registry sources. Running
`node scripts/registry-check.mjs` in the hub therefore compares the live v2
bytes with the sources that produced them.

### Upgrading a consumer to v3

1. Change the source in `registry/` here; add the item to
   `registry/registry.json` and bump `meta.version`.
2. Run `pnpm build` (validation + static export), deploy `main`, and confirm
   `/r/v2/*.json` still serve the old bytes.
3. Publish the new channel as `/r/v3/*` (new manifest snapshot + frozen
   checksums) instead of editing v2.
4. In each product site: update `registry` in `registry.lock.json` to
   `https://agore.dev/r/v3`, run `node scripts/registry-install.mjs`, review
   the diff, then commit the installed files and the lock.
5. Run `node scripts/registry-check.mjs` in that site's CI.

Never reuse a channel: a v2 URL must keep serving the v2 bytes forever.

## Operations

```bash
pnpm crawl      # crawl all three sitemaps, internal/cross-site links, .md
pnpm health     # key assertions for the three sites and the registry
```

- `.github/workflows/ci.yml` runs on push/PR: isolated frozen install, build,
  typecheck and the local export assertions.
- `.github/workflows/health.yml` runs every 6 hours: key assertions plus the
  full crawler.
- `docs/runbook.md` covers the branch/merge rule, rollback, registry release
  and drift handling.

## Contributing

**Do not develop directly on `main`.** A topic branch or a dedicated worktree
are both fine; the rule is that development, validation and commits happen
outside `main`, and `main` only receives validated merges. The full, copyable
procedure is section 1 of [`docs/runbook.md`](docs/runbook.md).

1. Start from the latest `main` with a `feat/`, `fix/` or `chore/` branch:

   ```bash
   git fetch origin
   git switch -c feat/<name> origin/main
   # or: git worktree add ../agore-<name> -b feat/<name> origin/main
   ```

2. Run the full gate on the branch:

   ```bash
   pnpm install --frozen-lockfile --config.node-linker=isolated
   pnpm build
   pnpm typecheck
   pnpm check:export
   ```

   `check:export` validates the local `out/`: 10 sitemap URLs, 12 HTML pages,
   v1/v2 registry JSON, the token digest, `llms.txt`/`robots.txt`/`_redirects`
   and every internal link.

3. Before merging, rebase onto the latest `main` and run the gate again:

   ```bash
   git fetch origin
   git rebase origin/main
   pnpm install --frozen-lockfile --config.node-linker=isolated
   pnpm build && pnpm typecheck && pnpm check:export
   ```

4. Push the branch normally (first time with `-u`), then merge `main` with a
   fast-forward or a merge commit and a normal push:

   ```bash
   git push -u origin feat/<name>
   git switch main
   git pull --ff-only origin main
   git merge --ff-only feat/<name>
   git push origin main
   ```

   **Never force-push `main`** (`git push --force` and `--force-with-lease` are
   both forbidden there). If the push is rejected, fetch/rebase or redo the
   merge instead of rewriting shared history. Recovery steps, including when to
   notify collaborators, are in the runbook.

## Deploy

`output: 'export'` writes a fully static site to `out/`. Cloudflare Pages
builds the repository root with `pnpm build` and serves `out/`. The Pages image
uses Node 22 / pnpm 10; `.nvmrc` pins the same major. Do not add server-only
routes: every endpoint under `app/r/**` and `app/tokens/**` is static.
