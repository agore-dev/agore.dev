# Runbook

Operational steps for the three Agore sites and the public registry. Nothing
here changes DNS or Cloudflare project configuration; those remain manual.

## 1. 分支与合并（Branch and merge）

**规则：不要在 `main` 上直接开发。** 用分支或用 worktree 都可以，两者不强制某一种；关键是开发、验证和提交都发生在 `main` 之外，`main` 只接收已经验证过的合并。

1. **从最新 `main` 开分支。** 分支名使用 `feat/`、`fix/` 或 `chore/` 前缀：

   ```bash
   git fetch origin
   git switch -c feat/<name> origin/main
   # 或者用 worktree（同样从 origin/main 开始）
   git worktree add ../agore-<name> -b feat/<name> origin/main
   ```

2. **在分支上跑完整校验。** 不要只看 `pnpm build` 的退出码，静态导出和公开端点约定也要一起检查：

   ```bash
   pnpm install --frozen-lockfile --config.node-linker=isolated
   pnpm build
   pnpm typecheck
   pnpm check:export
   ```

   `pnpm check:export` 是本地 `out/` 的全量校验：10 条 sitemap、12 个 HTML、`/r/v1` 与 `/r/v2` 的 JSON 数、v2 item 的 `files[].content`/`target`、`/tokens/v2.css` 与 `v2.json` 的 sha256、根 `llms.txt`/`robots.txt`/`_redirects`，以及导出 HTML 里所有站内链接是否有落点。

3. **合并前 rebase 到最新 `main`，rebase 后必须重跑一次构建**（lockfile 或生成物可能已经变化）：

   ```bash
   git fetch origin
   git rebase origin/main
   pnpm install --frozen-lockfile --config.node-linker=isolated
   pnpm build
   pnpm typecheck
   pnpm check:export
   ```

   如果 rebase 冲突，解决后 `git add` + `git rebase --continue`；不要在冲突未清理时合并。

4. **推分支，然后合并 `main`。** 首次推分支用 `-u`；合并走 fast-forward 或 merge commit，用普通 `git push`：

   ```bash
   git push -u origin feat/<name>

   # fast-forward（分支已 rebase 到 origin/main）
   git switch main
   git pull --ff-only origin main
   git merge --ff-only feat/<name>
   git push origin main

   # 或者显式 merge commit
   # git merge --no-ff feat/<name>
   ```

   如果 `main` 被另一个 worktree 占用，就在那个 worktree 里执行同样的 `pull --ff-only` + `merge --ff-only`；分支已经 rebase 到 `origin/main` 时，`git push origin feat/<name>:main` 也是一次普通的 fast-forward 更新，不属于 force-push。

   **禁止 force-push `main`**：不要执行 `git push --force origin main`，也不要用 `--force-with-lease` 绕过保护。`main` 被拒绝时应该 `git fetch`、rebase 或重新合并，而不是重写远端历史。

5. **误 force-push 之后的恢复。** 先停下来，不要再用 force 去“修”：

   - 立刻通知维护者和正在基于 `main` 工作的人；在频道/issue 里记录发生时间和被影响的提交范围。
   - 找旧 tip：`git reflog show origin/main`（本仓库 fetch 过的旧值）、`git reflog`、GitHub 的部署/事件记录，或 Cloudflare Pages 的历史部署 commit。
   - 在旧 tip 上建恢复分支：`git branch recovery/<date> <old-sha>`，检查后把丢失的提交 `git cherry-pick` 到当前 `main`（或把恢复分支正常 merge 进来），再用普通 `git push origin main` 发布。优先“把丢失的提交加回来”，而不是再次改写 `main`。
   - 如果确实必须把 `main` 恢复到旧 tip（例如刚发现强推已发布错误历史），先取得维护者明确同意、约定维护窗口，并确认没有其他人的未合并工作；恢复后立即通知所有协作者重新 fetch/rebase。不要让恢复动作本身变成第二次静默 force-push。

   必须在以下情况通知别人：`main` 历史已被改写；有人可能已经基于旧 `main` 拉过分支；线上部署来自被改写的提交；或者无法从 reflog/部署记录重建丢失的提交。

## 2. Rollback a bad deploy (hub)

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

**Do not verify with hand-run `curl`.** A successful Pages deployment plus a green
CI run is the acceptance signal; live coverage belongs to `health.yml`, which
checks the three sites every six hours. Running one-off requests from a laptop
adds nothing the scheduled job does not already cover, and this host's TLS to
Cloudflare is slow enough to produce false failures.

## 3. Publish a registry item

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

## 4. Handle drift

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

## 5. CI and scheduled health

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

## 6. Token artifact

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
