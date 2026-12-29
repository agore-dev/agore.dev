# Runbook

Operational steps for the three Agore sites and the native shadcn registry.

## 1. Branch and merge

Do not develop directly on `main`. Use a branch or worktree with a `feat/`,
`fix/` or `chore/` prefix, validate there, then merge into `main`.

```bash
git fetch origin
git switch -c feat/<name> origin/main
pnpm install --frozen-lockfile --config.node-linker=isolated
pnpm build
pnpm typecheck
pnpm verify
```

`pnpm verify` checks the local `out/` export only (sitemap, canonical/hreflang,
internal links, `llms.txt`, `robots.txt`, `_redirects`, `out/r/*.json`). Rebase
and re-run the same checks before merging. Never force-push `main`.

## 2. Rollback a bad deploy

1. Cloudflare Pages → Deployments → pick the last good production deployment
   and roll back.
2. Revert the bad commit on `main` so the repository matches production.
3. Purge Cloudflare cache (or just `/`, `/sitemap.xml`, `/llms.txt`, `/r/*`).

Use the scheduled health workflow for live coverage instead of hand-run curl
checks.

## 3. Publish a shared UI change

1. Edit the source in `components/agore/` or `styles/agore-tokens.css` and, if
   needed, `registry.json`.
2. Run `pnpm build && pnpm typecheck && pnpm verify` locally.
3. Push `main`; Cloudflare Pages runs `pnpm build`, which runs
   `shadcn build -o public/r` before `next build`.
4. Update each docs site in its own repository:

   ```bash
   pnpm dlx shadcn@latest add @agore/agore-shell --overwrite
   git diff
   ```

   Review and commit the copied files. There is no lockfile or CI drift check.

To test locally before `agore.dev` is deployed, temporarily point `@agore` in
`components.json` at `http://localhost:3000/r/{name}.json`, run the command,
then restore `https://agore.dev/r/{name}.json`.

## 4. CI and scheduled health

- **ci** (`.github/workflows/ci.yml`): frozen install, `pnpm build`,
  `pnpm typecheck`, export assertions.
- **health** (`.github/workflows/health.yml`): once a day at 04:17 UTC
  (`17 4 * * *`), asserts language roots, `llms.txt`, non-empty sitemaps,
  registry JSON shape and sampled `{url}.md` responses on the docs sites.
  There are no hardcoded sitemap counts.

Run locally: `node scripts/health-check.mjs` (network required).

## 5. Tokens

`styles/agore-tokens.css` is the single source of truth for hex semantic
tokens and typography. Consumers import their copied `styles/agore-tokens.css`
in `app/global.css` and override only their site accent (`--primary`, `--ring`,
`--accent`, sidebar equivalents).
