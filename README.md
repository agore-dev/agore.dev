# Agore monorepo

One pnpm workspace for the Agore sites. Each app is still its own static
Next.js export deployed to its own Cloudflare Pages project — the domains and
URLs do not change.

| Path | Package | Site | Output |
| --- | --- | --- | --- |
| `apps/www` | `@agore/www` | https://agore.dev | `apps/www/out` |
| `apps/skill` | `@agore/skill` | https://skill.agore.dev | `apps/skill/out` |
| `apps/eval` | `@agore/eval` | https://eval.agore.dev | `apps/eval/out` |

Shared code lives in `packages/ui` (magicui + shadcn primitives),
`packages/brand` (design tokens, typography, logos) and `packages/docs`
(Fumadocs presentation components). `docs/monorepo-plan.md` is the migration
plan.

## Getting started

The two docs apps read their content from the product repositories, mounted as
submodules under `vendor/`:

```bash
git submodule update --init --recursive
git submodule foreach --recursive 'git lfs install --local && git lfs pull'
pnpm install
pnpm build                   # sync content, then build all three apps
```

```bash
pnpm dev                     # every app in parallel
pnpm --filter @agore/www dev # one app
pnpm docs:sync               # materialize vendor content into apps/*/content
pnpm docs:sync:check         # fail if the copy is stale (CI gate)
pnpm check:links             # static link check over all three out/ dirs
```

Each docs app runs `docs-sync --app=<name>` before its own `build`, so
`cd apps/skill && pnpm build` also works. For day-to-day editing of the docs
apps, run `pnpm docs:sync` once (or `pnpm docs:sync --app=skill`), then
`pnpm --filter @agore/skill dev`.

Versions shared by every app are pinned in the `catalog` block of
`pnpm-workspace.yaml`; apps reference them as `"next": "catalog:"`.

## Docs content

`vendor/agore-skill` and `vendor/agore-eval` are git submodules. Only their
`docs/content` (Markdown/MDX and `meta.json`) and documentation media are
copied into the apps; the generated paths are gitignored:

| Source | Destination |
| --- | --- |
| `vendor/agore-skill/docs/content` | `apps/skill/content` |
| `vendor/agore-skill/docs/public/demos` | `apps/skill/public/demos` |
| `vendor/agore-eval/docs/content` | `apps/eval/content` |
| `vendor/agore-eval/docs/public/docs` | `apps/eval/public/docs` |
| `vendor/agore-eval/docs/public/demo.gif` | `apps/eval/public/demo.gif` |

To preview unpushed docs, point the sync at a local checkout instead:

```bash
AGORE_SKILL_DIR=/path/to/agore-skill AGORE_EVAL_DIR=/path/to/agore-eval pnpm docs:sync
```

Updating content is a submodule bump: `git -C vendor/agore-skill pull`, then
commit the new gitlink.

## Apps

- `apps/www` — ecosystem hub, projects directory and blog
  (see `apps/www/README.md`).
- `apps/skill`, `apps/eval` — product landing pages and Fumadocs documentation.

## Deploy

Each Cloudflare Pages project keeps its own settings:

| Project | Root directory | Build command | Output |
| --- | --- | --- | --- |
| `agore-dev` | `apps/www` | `pnpm build` | `out` |
| `agore-skill` | `apps/skill` | `pnpm build` | `out` |
| `agore-eval` | `apps/eval` | `pnpm build` | `out` |
