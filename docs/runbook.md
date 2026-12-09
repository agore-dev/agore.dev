# Runbook

Operational steps for the three Agore sites and the public registry. Nothing
here changes DNS or Cloudflare project configuration; those remain manual.

## 1. Rollback a bad deploy (hub)

1. **Cloudflare Pages deployment rollback** — open the `agore.dev` Pages
   project → Deployments → pick the last known-good production deployment →
   *Rollback to this deployment*. Static files under `out/` are replaced.
2. **Git revert** — `git revert <bad-commit>` and push `main`. This keeps the
   repository and the deployed artifact aligned; do not rely on the Pages
   rollback alone for more than a few hours.
3. **Purge cache** — Cloudflare dashboard → Caching → Configuration → *Purge
   Everything* (or purge `/`, `/sitemap.xml`, `/llms.txt`, `/r/*`,
   `/tokens/*`). Immutable `/tokens/v2.<sha>.css` URLs do not need purging;
   their content cannot change.

Verify after rollback:

```bash
curl -sI https://agore.dev/en | head -1
curl -s https://agore.dev/sitemap.xml | grep -o '<loc>[^<]*' | wc -l   # 10
curl -s https://agore.dev/r/v1/registry.json | jq '.items | length'    # 4
curl -s https://agore.dev/r/v2/registry.json | jq '.items | length'    # 7
node scripts/health-check.mjs
```

## 2. Publish a registry item

1. Edit the source under `registry/<item>/` and the manifest
   `registry/registry.json`. Bump `meta.version` only when the channel changes.
2. Run the gate locally:

   ```bash
   pnpm install --frozen-lockfile --config.node-linker=isolated
   pnpm build          # runs registry-validate + next build
   pnpm typecheck
   ```

3. Push `main`. Cloudflare Pages rebuilds; the GitHub `ci` workflow must pass.
4. Verify the new channel before asking consumers to upgrade:

   ```bash
   for name in registry agore-mark agore-tokens agore-footer agore-status-card \
               agore-header agore-button agore-input; do
     curl -fsS "https://agore.dev/r/v2/${name}.json" > /dev/null && echo "ok ${name}"
   done
   ```

5. Update each product site in its own repository:
   `registry.lock.json` → `node scripts/registry-install.mjs` → review diff →
   `node scripts/registry-check.mjs` → commit.

### Creating the next immutable channel (v3)

- Copy `registry/registry.json` to `registry/v3/registry.json` and change the
  absolute dependency URLs to `/r/v3/`.
- Add `registry/v3/files.sha256` with the published source hashes.
- Add `app/r/v3/**` routes backed by the v3 manifest, and make the mutable
  `/r/` channel point at v3 only after the v3 URLs are live.
- Never edit v1 or v2 item bytes. `registry-validate` fails if the v1
  checksums change.

## 3. Handle drift

`registry-check.mjs` compares the lock with the live channel and the local
files. Exit code 1 means one of:

| Output | Meaning | Action |
| --- | --- | --- |
| `upstream ... DRIFT` | the channel does not match the lock | someone published over an immutable channel, or the lock points at the mutable `/r/` | republish the original bytes on the locked channel, or review and `--update` the lock against a new channel |
| `local ... DRIFT` | an installed component was edited | move the customisation into a wrapper, then reinstall; or accept the local fork and stop checking that file |
| `item JSON changed` | metadata/content changed at the locked URL | same as upstream drift |
| `file count changed` | a new file was added to the item | review the item, then `--update` |

Process:

```bash
node scripts/registry-check.mjs --lock registry.lock.json --root .
# inspect the printed paths and hashes
node scripts/registry-install.mjs --lock registry.lock.json --root . --dry-run
node scripts/registry-install.mjs --lock registry.lock.json --root .
node scripts/registry-check.mjs
```

Do not silence a drift check by editing the lock without reviewing the upstream
diff. A lock change is a dependency upgrade.

## 4. CI and scheduled health

- **ci** (`.github/workflows/ci.yml`): push/PR, isolated frozen install,
  `pnpm build`, `pnpm typecheck`.
- **health** (`.github/workflows/health.yml`): every 6 hours and on demand.
  Asserts `/en` for all three sites, `llms.txt`, sitemap counts (10/133/121),
  registry v1 + v2 endpoints, the token digest, and sampled `{url}.md`.
  Then runs the full crawler.

Run the same checks locally:

```bash
node scripts/health-check.mjs
node scripts/crawl-links.mjs
```

If health fails only on one origin, check the Pages deployment for that origin
first; the crawler only fails on 404/5xx and skipped external origins are not
treated as errors.

## 5. Token artifact

- The published challenge is `/tokens/v2.css` plus
  `/tokens/v2.<sha256>.css` and `/tokens/v2.json`.
- A consumer lock can pin the digest and optionally vendor the file:

  ```json
  {
    "tokens": {
      "url": "https://agore.dev/tokens/v2.css",
      "sha256": "<from /tokens/v2.json>",
      "path": "styles/agore-tokens.css"
    }
  }
  ```

- If the digest changes unexpectedly, compare `tokens/core.css`,
  `app/tokens.css`, `app/typography.css` and the `--agore-*` block in
  `lib/tokens.ts`. The hash is over exactly those bytes.
- A token change is a visual change: ship it as a new artifact version rather
  than silently editing the current one.
