# Agore Monorepo 方案（独立域名版）

- 状态：**设计稿；本文取代 `docs/merge-plan.md` 的 URL 部分**（旧文档保留作为盘点与
  TanStack 研究参考，见文末说明）
- 目标：三个站点各自保留域名与 URL，代码收敛到 `/Users/yufei/workspace/github/agore-dev/agore.dev`
  这一个 pnpm workspace
- Spike 位置：`/private/var/folders/4z/cwzzkq857rld3k2ssf3631yw0000gn/T/opencode/mono-spike`
- 所有命令与输出均为 2026-12-07 在本机实际执行的结果（Node 24.14.0，pnpm 10.32.1）

---

## 0. 结论

**可行，已用真实构建验证；三个域名与 URL 不需要任何改动。**

### 0.1 四句话结论

1. **Monorepo 形态**：pnpm workspace（`apps/*` + `packages/*`）足够；3 个 app、3 个共享包，
   暂不需要 Turborepo。Spike 里 `pnpm -r --parallel build` 同时构建 2 个站只要 **6.6s**
   （warm cache），冷构建 7.7s + 13.7s。
2. **Next.js 没有官方 “remote markdown” 机制**。`@next/mdx` 明确“sources data from local
   files”；`next-mdx-remote` 是 HashiCorp 的第三方包，且**已归档停止维护**（v6.0.0）。
   但 `output: 'export'` 下**构建期 fetch + `@mdx-js/mdx` 渲染是可行的**，spike 已产出静态 HTML
   （见 §3.2）。
3. **Fumadocs 不能吃远程内容**：`fumadocs-mdx` 依赖 `tinyglobby`/`chokidar` 扫描本地目录，
   `defineDocs({ dir })` 必须有目录，生成的页面数据要求已编译好的
   `body/toc/structuredData/getText`（`node_modules/fumadocs-mdx/dist/types-DfxNhkVk.d.ts`）。
   自定义 `StaticSource` 只是“文件清单”接口，不会替你编译 MDX；`DynamicSource` 需要运行时，
   静态导出用不了。
4. **推荐内容接入方式**：**构建前 sync**（submodule → `apps/<app>/content`），
   不是运行时/渲染期 remote MDX。若允许把文档正文搬进 monorepo，则“直接入库”更简单，
   可以完全绕开 submodule 与跨仓库 LFS。

### 0.2 卡点

| 卡点 | 结论 | 证据 |
| --- | --- | --- |
| 远程 MDX 渲染 | 可行但只能替代“简单 MDX”，替代不了 fumadocs 的 TOC/搜索/处理后的 Markdown | §3.2、§3.3 |
| LFS | 三个仓库都用 LFS；raw/tarball 只给 131B 指针 | §3.4.3 |
| 版本漂移 | 同一个 workspace 已经能装出 next 16.5.0 与 16.4.6 两个版本 | §2.3 |
| Tailwind 4 | workspace 包不在 app 的扫描范围，必须显式 `@source` | §1.3 |

---

## 1. Spike：最小可行验证

### 1.1 做了什么

在 `/private/var/folders/4z/cwzzkq857rld3k2ssf3631yw0000gn/T/opencode/mono-spike` 下：

1. 建 pnpm workspace（`apps/*`、`packages/*`）；
2. 把 `agore.dev` 复制成 `apps/www`，抽出 `packages/ui`（magicui + shadcn 基元）与
   `packages/brand`（tokens/typography CSS）；
3. 把 `agore-skill/docs` 复制成 `apps/skill`，让它同时消费 `@agore/ui` 与
   `@agore/docs`（共享的 fumadocs MDX 组件包）；
4. 额外建 `apps/remote`，验证 `output: 'export'` 下构建期 fetch 远程 Markdown 并渲染；
5. 两个站点各跑一次 `next build`，产出两个 `out/`（另有 `apps/remote` 作为第三个 demo）。

关键命令：

```bash
cd /private/var/folders/4z/cwzzkq857rld3k2ssf3631yw0000gn/T/opencode/mono-spike
pnpm install
pnpm --filter @agore/www build
pnpm --filter @agore/skill build
pnpm -r --parallel build
pnpm --filter @agore/remote-md-demo build
```

### 1.2 实测结果

| 项目 | 结果 |
| --- | --- |
| 首次 `pnpm install` | `Packages: +273`，`Done in 1m 3.7s`（registry 为 npmmirror，含网络等待） |
| 二次 `pnpm install` | `resolved 742`，`Done in 6.3s` |
| `node_modules` | **1.2G**（pnpm 硬链接后的实际占用） |
| 单个 lockfile | `pnpm-lock.yaml` 265,807 B |
| `apps/www` 构建 | `Compiled successfully in 1869ms`，15 个预渲染页面，**7.7s**，`out/` 12M，11 个 HTML |
| `apps/skill` 构建 | 403 个静态页面，**13.7s**，`out/` 71–73M，135 个 HTML，130 张 OG，搜索索引 4,807,297 B |
| 两站并行（warm） | **6.6s**（`pnpm -r --parallel build`） |
| `apps/remote` 构建 | 2.5s，`out/` 684K，HTML 内含远程 README 的 `<h1>`（见 §3.2） |

页面数与独立仓库构建一致（www 11、skill 135），URL 未变化。

### 1.3 共享包是否真的生效

把 `packages/ui/src/magicui/border-beam.tsx` 的 className 临时加一个
`ring-[7px]`，只改这一处，重新构建两个 app：

```bash
pnpm --filter @agore/www build && pnpm --filter @agore/skill build
grep -c 'ring-\\\[7px\\\]' apps/www/out/_next/static/chunks/*.css
grep -c 'ring-\\\[7px\\\]' apps/skill/out/_next/static/chunks/*.css
```

输出：

```
apps/www/out/_next/static/chunks/3vygcw3nnq5ki.css:1
apps/skill/out/_next/static/chunks/27l7gu9cuy5xw.css:1
```

一处改动、两个站点 CSS 同时命中，证明共享包 + Tailwind 扫描链路成立。

**必须加的一行**（否则共享包里的 class 不会进 CSS）：

```css
/* apps/<app>/app/global.css，路径相对于该 CSS 文件 */
@source '../../../packages/ui/src';
```

Spike 里第一次没加时，`meteor` / `brand-mint` 只在 app 自己源码出现时才被编译；
加上后才从 `packages/ui` 扫到。同样的规则也适用于 `packages/docs`。

### 1.4 Spike 中真实踩到的失败

共享 `packages/docs` 后，`apps/skill/components/mdx.tsx` 里写了：

```ts
export type { MDXProvidedComponents } from '@agore/docs/mdx';
```

`next build` 的 TypeScript 阶段报：

```
components/mdx.tsx(2,15): error TS2305: Module '"@agore/docs/mdx"' has no exported member 'MDXProvidedComponents'.
Failed to type check.
```

原因：`MDXProvidedComponents` 是包内 `declare global`，不是导出成员。删掉这行类型再导出后
构建通过（403 页、130 OG 全出）。结论：跨包共享时，**全局类型声明与具名导出要分开处理**，
不能靠“原样 re-export”。

### 1.5 Spike 结论

- pnpm workspace + `output: 'export'` + Fumadocs 的 130 页文档站可以在 monorepo 里正常构建；
- `packages/ui`、`packages/brand`、`packages/docs` 三层共享都成立；
- Tailwind 4 必须显式 `@source`；
- 构建时间与单独仓库相比没有明显退化（skill 13.7s 含 130 张 OG）。
- 未在 spike 中搬 `eval`：它与 skill 同构（同版本 Fumadocs、同 `app/[lang]/docs` 结构），
  多出的 `Terminal`/`ApiKeySetup`/`TuiKeymap` 已按“重命名 + 产品感知映射”设计；
  eval 的构建时间预计与 skill 同规模（约 10–14s），Stage 4 会用真实构建补齐。

---

## 2. 可行性分析

### 2.1 monorepo 形态：pnpm workspace，是否加 Turborepo

| 方案 | 结论 |
| --- | --- |
| 只用 pnpm workspace（推荐起步） | `pnpm -r build` / `pnpm --filter` 足够；零额外配置；CI 直接可用 |
| pnpm workspace + Turborepo | 有任务图、增量与远程缓存；但只有 3 个 app、构建 < 20s，收益有限；还多一个需要维护的 `turbo.json` 与 CI 里的 turbo 缓存 |

建议：**先只用 pnpm workspace**。当 app 数量 ≥ 5，或单次全量构建 > 5 分钟，再引入 turbo。
Spike 数据：全量并行 6.6s（warm），冷构建合计 ~21s，没有到需要任务编排的规模。

### 2.2 共享什么：packages 设计

| 包 | 职责 | 来源 | Spike 验证 |
| --- | --- | --- | --- |
| `packages/ui` | `magicui/*`、`ui/*`（shadcn 基元）、`lib/cn.ts` | 三站逐字节一致的 6 个 magicui + 各自的 ui 基元 | ✅ 两站同时消费 |
| `packages/brand` | `tokens.css`、`typography.css`（只导出 CSS） | `agore.dev/brand`（与两站完全一致） | ✅ 通过 `@import '@agore/brand/tokens.css'` |
| `packages/docs` | 文档站展示层：`getMDXComponents`、`Terminal`、`Mermaid`、`FileTree`、`CommandTabs`、`VhsDemo`、OG/llms/search 辅助函数 | `agore-skill/docs/components` + `agore-eval/docs/components` 去重 | ✅ `@agore/docs/mdx` 被 skill 构建消费 |
| `packages/config` | `tsconfig.base.json`、共享 postcss（若需要）、ESLint/Prettier 配置、`docs-sync` 脚本常量 | 新写 | 未验证（配置类，风险低） |

**不放进共享包的东西**（重要）：

- `lib/source.ts`、`source.config.ts`、`app/[lang]/docs/layout.tsx` 的页面树参数：
  这些与“本站内容目录 + URL”强绑定，留在各 app；共享包里只放接收参数的展示组件。
- 文案字典：三站文案不同（首页/落地页），留在 app；只有 Fumadocs UI 的
  `translations` 可以共享（skill 的中文字典可给 eval 复用）。
- `next.config.mjs`：每站的 `transpilePackages`、`images`、`basePath` 不同，各自保留。

### 2.3 依赖版本一致性（逐站读 `package.json` 的真实版本）

| 依赖 | agore.dev | skill | eval | 合并建议 |
| --- | --- | --- | --- | --- |
| next | `^16.4.6` → spike 解析到 **16.5.0** | `16.4.6` | `16.4.6` | catalog 统一 `16.4.6` 或 `16.5.0`（二选一，全仓一致） |
| react / react-dom | `^19.3.1` | `^19.3.1` | `^19.3.1` | 一致，无需动 |
| fumadocs-core | `^16.19.8` → spike 解析 **16.20.0** | `16.19.10` | `16.19.10` | catalog 统一 |
| fumadocs-mdx | `^15.6.4` → **15.6.6** | `15.6.5` | `15.6.5` | catalog 统一 |
| fumadocs-ui | 无 | `npm:@fumadocs/base-ui@16.19.10` | 同 skill | 只在 `packages/docs` 与两个 docs app 声明，版本必须一致 |
| tailwindcss | `^4.3.5` | `^4.3.5` | `^4.3.5` | 一致 |
| typescript | `^5.9.3` → **5.9.3** | `^7.0.2` → **7.0.2** | `^7.0.2` | **必须统一**；建议先统一到 5.9.x（生态兼容），或全仓 7.x 并重跑 typecheck |
| mermaid | 无 | `^11.12.0` → **11.17.2** | `^12.4.1` | 统一到 12.x 前先验证 skill 的 `Mermaid` 组件 API |
| motion | `^14.14.0` | `^15.0.1` | `^14.14.0` | 统一到 15.x 或 14.x，二选一 |
| lucide-react | `^1.84.0` | `^1.71.0` | `^1.71.0` | 统一；图标名变化需回归 |

不一致的真实后果（spike 已出现，不是假设）：

1. **pnpm 允许同一个 workspace 装多个版本**：spike 同时存在 next 16.5.0（www）与 16.4.6
   （skill），都能构建；`.pnpm` 里两份，`node_modules` 变大，但不会互相污染。
2. **Next 16 的“单实例”只在一个 app 内成立**：只要 `packages/*` 不直接依赖 `next`
   （用 peer），每个 app 只有一份 next，不会出现 “multiple instances of React/Next”。
3. **Tailwind 4 的 `@source` 按路径扫描**：版本不同不会报错，但共享包路径没加就一定缺样式
   （spike 已验证）。
4. **lockfile 只有一份**：任何 app 加依赖都会改同一个 `pnpm-lock.yaml`，这是 monorepo 的
   主要协作摩擦；用 catalog 把“版本升级”集中成一次改动，可以减少冲突面。

建议在 `pnpm-workspace.yaml` 里用 **pnpm catalog** 固定版本（pnpm 10 支持）：

```yaml
packages:
  - apps/*
  - packages/*

catalog:
  next: 16.4.6
  react: 19.3.1
  react-dom: 19.3.1
  fumadocs-core: 16.19.10
  fumadocs-mdx: 15.6.5
  tailwindcss: 4.3.5
  typescript: 5.9.3
```

app 里写 `"next": "catalog:"`。升级时只改一处，三个 app 同步。

### 2.4 三个 `out/` 与 Cloudflare Pages

现状不变：三个站都是 `output: 'export'`，合并后仍然**三次构建、三个 `out/`、三个 Pages 项目**。
这是“独立域名、URL 不变”的最低风险形态。

| app | Pages 项目（沿用/新建） | Root directory | Build command | Output | 域名 |
| --- | --- | --- | --- | --- | --- |
| `apps/www` | `agore-dev` | `apps/www` | `pnpm build` | `out` | `agore.dev` |
| `apps/skill` | `agore-skill` | `apps/skill` | `pnpm build` | `out` | `skill.agore.dev` |
| `apps/eval` | `agore-eval` | `apps/eval` | `pnpm build` | `out` | `eval.agore.dev` |

Root 设成 `apps/<app>` 是可以的，Spike 实测：

```bash
cd apps/www && pnpm install --frozen-lockfile   # 正常，pnpm 向上找到 workspace 根
cd apps/www && pnpm build                       # 5.1s，out/ 下 11 个 HTML
```

pnpm 会从子目录向上识别 workspace 与唯一的 `pnpm-lock.yaml`；`pnpm build` 直接跑该
package 的 script，产物在同目录 `out/`。Pages 的 Output directory 要填相对 Root 的
`out`，**不是** `apps/www/out`。

备选（等价）：Root 留空，Build command 用 `pnpm --filter @agore/www build`，
Output 填 `apps/www/out`。三个项目保持同一种配置即可，不要混用。

- **Preview**：Pages Git 集成会给每个项目、每个分支生成独立 preview（URL 形如
  `<branch>.<project>.pages.dev`），三个项目互不影响。若走 Actions，用
  `wrangler pages deploy ... --branch "$GITHUB_HEAD_REF"` 手动生成 preview。
- **生产**：`--branch main`（Pages 的 production branch 设置保持一致）。
- **GitHub Actions matrix**：推荐“一个构建 job + 一个部署 matrix”，避免三次 install：

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { submodules: recursive, lfs: true }
      - run: git submodule foreach --recursive 'git lfs install --local && git lfs pull'
      - uses: pnpm/action-setup@v4
        with: { version: 10 }
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm -r --filter './apps/www' --filter './apps/skill' --filter './apps/eval' build
      - uses: actions/upload-artifact@v4
        with: { name: out-www, path: apps/www/out, if-no-files-found: error }
      - uses: actions/upload-artifact@v4
        with: { name: out-skill, path: apps/skill/out, if-no-files-found: error }
      - uses: actions/upload-artifact@v4
        with: { name: out-eval, path: apps/eval/out, if-no-files-found: error }

  deploy:
    needs: build
    strategy:
      fail-fast: false
      matrix:
        include:
          - { app: www,   project: agore-dev }
          - { app: skill, project: agore-skill }
          - { app: eval,  project: agore-eval }
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: { name: 'out-${{ matrix.app }}', path: out }
      - run: npx wrangler pages deploy out --project-name "${{ matrix.project }}" --branch main
```

如果直接用 Pages Git 集成，则三个项目各自触发构建：一次 push 会启动三次 install + build，
CI 分钟数 ×3，但不需要维护 workflow。

### 2.5 成本

| 指标 | 单仓三次构建（spike 实测/推算） | 备注 |
| --- | --- | --- |
| 依赖安装 | 首次 ~60s（含网络），缓存后 ~6s | 1.2G `node_modules`，pnpm store 可复用 |
| 单站构建 | www 7.7s；skill 13.7s；eval 预计 10–14s（与 skill 同规模，未实测） | 除 eval 为推算外，均为本机 warm 数据 |
| 全量并行 | 6.6s（warm，两个 app） | 冷启动约 21s |
| CI | 单 job 全量 + 3 个部署 ≈ 2–3 分钟/次 | Pages 三次构建则约 3 倍 |
| Pages 构建上限 | 20 分钟/次 | 当前离上限很远 |
| 缓存 | pnpm store + `.next/cache` + `.source` | `.source` 每次生成，成本可忽略 |

### 2.6 风险

| 风险 | 影响 | 对策 |
| --- | --- | --- |
| 版本漂移 | 同仓两个 next/fumadocs 版本，行为差异难排查 | catalog 固定版本；CI 加 `pnpm ls next --depth -1 -r` 断言唯一 |
| 共享包改动的影响面 | 改 `packages/ui` 一次影响 3 站 | 共享包改动必须三站都构建；PR 模板加 checklist；视觉回归可选 |
| Tailwind 扫描漏包 | 共享包里的 class 缺失，线上样式坏但构建成功 | 每个 app 的 `global.css` 显式 `@source`；加一个 grep 断言 |
| 跨 app 引用 | 有人从 `apps/skill` 直接 import `apps/www` | ESLint `no-restricted-imports` 禁止 `apps/*` 互相引用 |
| 单一 lockfile 冲突 | 并行 PR 经常冲突 | catalog + 小 PR + `pnpm install --lockfile-only` |
| LFS | 子模块内 LFS 不 smudge，构建出 131B 指针 | §3.4.3 的 `git lfs install --local && git lfs pull` |
| Pages 配置混用 | Root=`apps/x` 时 Output 误填 `apps/x/out`，部署空目录 | 三个项目统一用“Root=apps/x、Output=out”；或统一用“Root 空 + filter”；CI 加 `test -f apps/x/out/index.html` |
| 三站共用 Next 缓存目录 | 无（各 app 自己的 `.next`） | 不需要处理 |

---

## 3. 文档内容怎么进 monorepo（重点）

### 3.1 先给事实：Next.js 的 “remote markdown” 到底是什么

| 说法 | 核实结果 | 依据 |
| --- | --- | --- |
| Next.js 有官方 “remote markdown” 机制 | **没有** | 官方 MDX 指南只描述 `.md/.mdx` 文件路由与 import；`@next/mdx` 原文：“**It sources data from local files**”（nextjs.org/docs/app/guides/mdx，2026-11-23） |
| `@next/mdx` 支持远程 URL | **不支持** | 同上；它只把本地文件编译成模块 |
| `next/image` 的 `remotePatterns` 能加载远程 Markdown | **不能**，只针对图片 | `remotePatterns` 是 Image Optimization 的域名白名单 |
| `next-mdx-remote` 是官方的 | **不是** | HashiCorp 的第三方包（`github.com/hashicorp/next-mdx-remote`），npm v6.0.0；README 顶部写明 “**This project is archived and is no longer supported**” |
| App Router + `output: 'export'` 能否构建期 fetch 并渲染 MDX | **能**，但需要自己编译 MDX | 官方 Static Exports 文档：“Server Components … will run during the build”，示例 `fetch` 注释 “This fetch will run on the server during next build”；spike 见 §3.2 |
| 官方文档那句 “remote MDX files fetched dynamically on the server” | 指的是“在服务端/构建期取回字符串再交给 MDX 编译器”，不是框架内置的远程内容功能 | 同一页没有对应的 API 或配置项 |

结论：**没有一个“打开开关就能远程加载 Markdown”的 Next 机制**。能做到的是
“构建期把字符串取回来，自己调用 MDX 编译器渲染”。

### 3.2 实测：静态导出下构建期 fetch + 渲染

Spike 里新增最小 app `apps/remote`（`output: 'export'`），页面在 Server Component 里：

```tsx
// apps/remote/app/page.tsx
import { evaluate } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'

async function getRemoteMarkdown() {
  const res = await fetch('https://raw.githubusercontent.com/github/gitignore/main/README.md')
  if (!res.ok) throw new Error(`fetch failed: ${res.status}`)
  return res.text()
}

export default async function Page() {
  const markdown = await getRemoteMarkdown()
  const { default: MDXContent } = await evaluate(markdown, runtime as never)
  return <main><MDXContent /></main>
}
```

`pnpm --filter @agore/remote-md-demo build` 输出：

```
✓ Generating static pages using 4 workers (3/3) in 296ms
Route (app)
┌ ○ /
└ ○ /_not-found
```

`apps/remote/out/index.html` 里直接出现远程 README 的标题（服务端渲染结果）：

```html
<h1>A collection of <code>.gitignore</code> templates</h1>
<p>This is GitHub’s collection of …</p>
```

`out/` 684K，客户端 chunk 里没有 `raw.githubusercontent.com`（fetch 只在构建期跑了一次）。
**所以“构建期获取”本身没有问题；问题在“获取之后由谁编译”。**

### 3.3 Fumadocs 能不能吃远程内容：读 API 的结论

环境：`fumadocs-core 16.19.10`、`fumadocs-mdx 15.6.5`（skill/eval 的精确版本）。

证据 1：**内容源必须是本地目录**

```ts
// node_modules/fumadocs-mdx/dist/core-OVmyAj82.d.ts:154-161
interface DocsCollection<...> {
  type: 'docs';
  dir: string;          // ← 必填，没有 URL/remote 变体
  docs: DocCollection<...>;
  meta: MetaCollection<...>;
}

// :186-190
declare function defineDocs(options: {
  dir?: string;         // 省略时默认 content/docs，仍然是目录
  ...
}): DocsCollection<...>;
```

证据 2：**它确实在扫文件系统**

`node_modules/fumadocs-mdx/package.json` 的依赖包含 `tinyglobby ^0.2.17` 与
`chokidar ^6.0.0`；dist 的 `codegen`/`index-file` 构建产物里直接引用 `tinyglobby`。
`fumadocs-mdx` 在 `postinstall`（www 的配置）或构建期由插件扫描目录，生成 `.source/` 虚拟文件；扫描对象始终是本地磁盘目录。

证据 3：**页面数据要求“已编译的 MDX”**

```ts
// node_modules/fumadocs-mdx/dist/types-DfxNhkVk.d.ts:5-24
interface DocData {
  body: MDXContent                 // 编译后的 React 组件
  toc: TOCItemType[]               // 目录
  structuredData: StructuredData   // 搜索索引用的结构化数据
  _exports: Record<string, unknown>
}
interface DocMethods {
  info: FileInfo
  getText: (type: 'raw' | 'processed') => Promise<string>  // 从文件系统读原文
  getMDAST: () => Promise<Root>
}
```

证据 4：**`loader()` 只是“文件清单 → 页面树”的映射，不编译 MDX**

```ts
// node_modules/fumadocs-core/dist/index-Dyo_baWl.d.ts:367-379
interface StaticSource { files: VirtualFile[] }              // 同步、构建期
type DynamicSource = { files: () => Awaitable<VirtualFile[]> } // 异步、需要运行时
```

`fumadocs-core` 的 `PageData`（:411-418）只有 `title/description/icon/structuredData`，
`body/toc` 是 `fumadocs-mdx` 扩展出来的。也就是说：

- 你可以实现一个 `StaticSource`，在构建期把远程文件列出来，**但每页的 `body/toc` 得自己
  编译好塞进去**——等于重写一遍 `fumadocs-mdx` 的编译管线（remark/rehype 插件、
  代码高亮、TOC、structuredData、processed Markdown、类型生成）。
- `DynamicSource` + `dynamicLoader` 可以在请求时拉取，但 `output: 'export'` 没有请求时，
  静态导出直接不可用。

**结论：Fumadocs 没有远程 source 适配器；在静态导出下，正确形态只能是“构建前把文件落到
`content/`，再让 `fumadocs-mdx` 正常编译”。**

### 3.4 四种内容接入方式对比

前提：三个产品仓库继续保留 `docs/content/`（若允许搬走，见 3.4.5）。

#### 3.4.1 方式对比

| 方式 | 可复现性 | 新鲜度 | CI 依赖 | 实现成本 | LFS |
| --- | --- | --- | --- | --- | --- |
| **A. 直接入库**（内容搬进 `apps/*/content`） | 最高（就是本仓文件） | 改完即生效 | 无 | 最低 | 随主仓 LFS 一起拉 |
| **B. git submodule + 构建前 sync**（推荐） | 高（gitlink 钉 sha） | 子仓合并后需 bump 指针 | git 凭据 + LFS | 低（一段 `cp -R`） | 需 foreach lfs |
| C. GitHub API/raw 逐文件 | 中（钉 sha 才可复现） | 可跟分支，最“实时” | token + 限流 | 中（自研下载器） | raw/tarball 只给指针，要另处理 |
| D. tarball/codeload 整包 | 中（钉 sha） | 同 C | token + 限流 | 中 | tarball 同样是指针 |

#### 3.4.2 各方式的真实命令

**B（submodule + sync）**

```bash
git submodule add https://github.com/agore-dev/agore-skill vendor/agore-skill
git submodule add https://github.com/agore-dev/agore-eval  vendor/agore-eval

# 关键：checkout 的 lfs:true 不进子模块
git submodule foreach --recursive 'git lfs install --local && git lfs pull'

node scripts/docs-sync.mjs   # vendor/*/docs/content → apps/{skill,eval}/content
```

**C（raw 逐文件，private 仓库）**

```bash
curl -H "Authorization: Bearer $GH_TOKEN" \
  https://raw.githubusercontent.com/agore-dev/agore-skill/$SHA/docs/content/docs/en/index.mdx
```

文本可以，媒体不行：`public/og.png` 这类 LFS 文件返回的是 130 B 指针。

**D（tarball）**

```bash
curl -L -H "Authorization: Bearer $GH_TOKEN" \
  -o skill.tar.gz https://api.github.com/repos/agore-dev/agore-skill/tarball/$SHA
tar xzf skill.tar.gz
```

实测 tarball 里 `docs/public/demos/help.gif` 仍然是 **131 B 的 LFS 指针**。

#### 3.4.3 LFS 实测（决定 C/D 是否可行）

2026-12-07 实测（三个仓库均为 private；对象确实由 `git lfs ls-files` 确认）：

| 端点 | 非 LFS 文件 | LFS 文件 |
| --- | --- | --- |
| `raw.githubusercontent.com/{repo}/{sha}/{path}` + `Authorization: Bearer $TOKEN` | 真实内容（skill `index.mdx` 3,291 B） | **131–134 B 指针文本** |
| `api.github.com/repos/{repo}/contents/{path}` + `Accept: application/vnd.github.raw` | 真实内容 | **指针**（agore.dev `og.png` → 130 B） |
| `media.githubusercontent.com/media/{repo}/{sha}/{path}`（public 仓库） | 真实内容 | **真实内容**（noto-emoji LFS ttf → 147,882,884 B，无需 token） |
| `media.githubusercontent.com/media/...`（private 仓库） | — | **404**（Bearer / token / `?token=` / Basic 全部试过） |
| Contents API JSON 的 `download_url`（短时签名 token） | — | **真实内容**（og.png 81,988 B；eval `tui-overview.png` 101,500 B） |
| `api.github.com/repos/{repo}/tarball/{sha}` | 真实内容 | **指针**（skill `help.gif` 131 B） |
| `git clone` + `git lfs pull` | 真实内容 | 真实内容（需凭据） |

三仓 LFS 现状（注意：**skill 不是“不走 LFS”**，这是我上一版文档的错误，已纠正）：

| 仓库 | LFS 文件 | 路径 |
| --- | --- | --- |
| agore.dev | 5 | `artwork/*.png` ×2、`public/{agore-logo-dark,agore-logo-square,og}.png` |
| agore-skill | 8 | `docs/public/demos/*.{gif,mp4}` |
| agore-eval | 8 | `demo/demo.gif`、`docs/public/demo.gif`、`docs/public/docs/terminal/*.gif` ×4、`docs/public/docs/tui-*.png` ×2 |

结论：

- C/D 可行，但**必须为媒体单独走分支**：private 仓库用 Contents API 的签名
  `download_url`（约 18 个媒体 = 18 次 API 调用，远低于 5,000/h），或 `git clone + lfs pull`；
- B 用原生 `git lfs`，代价是必须记住 `git lfs install --local && git lfs pull`；
- A 完全没有跨仓库 LFS 问题。

#### 3.4.4 本地开发体验

writer 在 `agore-skill` 里改 Markdown，要在 monorepo 里预览：

```bash
# 方案 1：本地路径覆盖（推荐）
AGORE_SKILL_DIR=/Users/me/workspace/agore-skill \
AGORE_EVAL_DIR=/Users/me/workspace/agore-eval \
pnpm docs:sync --watch    # chokidar 监听，增量复制到 apps/*/content

# 另一个终端
pnpm --filter @agore/skill dev
```

- `docs:sync --watch` 用 `chokidar` 监听源目录，只复制变更文件；
- `fumadocs-mdx` 自己会监听 `apps/skill/content/docs`，复制完成后页面热更新；
- 没有本地 clone 时，脚本回退到 submodule 目录；两者都没有才报错（不要静默用旧内容）。

#### 3.4.5 推荐

**默认 B（submodule + 构建前 sync）**，原因：

1. 尊重“子项目保留 Markdown、文档与产品代码同仓评审”的现有约束；
2. gitlink 天然钉 commit，构建可复现，不需要自研“sha 清单”；
3. LFS 用 git 原生能力解决，不写下载器；
4. 三个站各自构建，sync 只是 `cp -R` + 13 处 eval 链接改写，逻辑极小。

如果用户愿意放弃“文档留在子仓库”，**A（直接入库）严格更简单**：没有 submodule、
没有跨仓库 LFS、没有 sync 脚本，CI 少一步；代价是文档 PR 与产品代码 PR 分离。
这一点放在 §7 决策里。

### 3.5 内容放在哪：`apps/<app>/content` 还是根 `content/`

推荐 **`apps/<app>/content`**：

- 每个 app 自包含，`defineDocs({ dir: 'content/docs' })` 不用改；
- 单独跑 `pnpm --filter @agore/skill build` 时不需要知道仓库其它部分；
- 同步脚本只写自己 app 的目录，互不干扰；
- eval 的 `/assets/eval` 改写、skill 的 `/demos` 也各自落在
  `apps/<app>/public`，与 URL 空间一一对应。

根 `content/` 只适合“三个 app 共享同一份文档”，而我们的三站内容本来就不同。

---

## 4. 目标目录树

`←` 标注来源；`新增` 表示新写；`同步` 表示构建前由脚本物化（可 gitignore）。

```
agore.dev/                                  ← 仓库根（现有仓库）
├─ pnpm-workspace.yaml                      新增：apps/* + packages/* + catalog
├─ package.json                             新增：root scripts（build/dev/sync）
├─ pnpm-lock.yaml                           合并：三个 lockfile → 一个
├─ tsconfig.base.json                       新增 ← 各站 tsconfig 的公共部分
├─ .github/workflows/deploy.yml             新增：install + 3 build + 3 deploy
├─ scripts/
│  ├─ docs-sync.mjs                         新增：submodule → apps/*/content + public
│  ├─ check-urls.mjs                        新增：三域名 URL 基线对比
│  └─ check-links.mjs                       新增：三个 out/ 的断链检查
├─ vendor/
│  ├─ agore-skill/                          git submodule（B 方案）
│  └─ agore-eval/                           git submodule
├─ packages/
│  ├─ brand/                                新增 ← agore.dev/brand
│  │  ├─ package.json
│  │  ├─ tokens.css
│  │  └─ typography.css
│  ├─ ui/                                   新增 ← 三站 components/{magicui,ui}
│  │  ├─ package.json                       exports: ./magicui/*, ./ui/*, ./lib/cn
│  │  ├─ src/magicui/…                      ← agore.dev/components/magicui（6 个，逐字节一致）
│  │  ├─ src/ui/…                           ← 三站 components/ui 的并集
│  │  └─ src/lib/cn.ts                      ← agore.dev/lib/utils.ts
│  ├─ docs/                                 新增 ← skill + eval 的文档展示层
│  │  ├─ package.json                       deps: fumadocs-ui(alias), fumadocs-core
│  │  ├─ src/mdx.tsx                        ← skill components/mdx.tsx（去重后）
│  │  ├─ src/terminal.tsx                   ← skill（保留 TerminalLine 语义）
│  │  ├─ src/terminal-block.tsx             ← eval（纯 pre，改名）
│  │  ├─ src/mermaid.tsx                    ← skill 版（主题感知）
│  │  ├─ src/file-tree.tsx                  ← skill
│  │  ├─ src/command-tabs.tsx               ← skill
│  │  ├─ src/vhs-demo.tsx                   ← skill
│  │  ├─ src/api-key-setup.tsx              ← eval
│  │  ├─ src/tui-keymap.tsx                 ← eval
│  │  ├─ src/og.ts                          ← skill og route 的公共部分
│  │  ├─ src/llms.ts                        ← skill lib/source 的 llms 部分
│  │  └─ src/translations.ts                ← skill lib/layout.shared 里的中文字典
│  └─ config/                               新增
│     ├─ tsconfig.base.json
│     └─ postcss.config.mjs（可选）
├─ apps/
│  ├─ www/                                  新增 ← agore.dev（原样搬迁）
│  │  ├─ app/ components/ lib/ public/
│  │  ├─ content/blog/…                     保留
│  │  ├─ next.config.mjs                    transpilePackages: ['@agore/ui']
│  │  ├─ source.config.ts
│  │  └─ package.json                       name: @agore/www
│  ├─ skill/                                新增 ← agore-skill/docs
│  │  ├─ app/ lib/ scripts/ public/         ← 原站点代码
│  │  ├─ content/docs/{en,zh}/…             同步（或入库，A 方案）
│  │  ├─ next.config.mjs                    transpilePackages: ['@agore/ui','@agore/docs']
│  │  └─ package.json                       name: @agore/skill
│  └─ eval/                                 新增 ← agore-eval/docs
│     ├─ app/ lib/ scripts/ public/
│     ├─ content/docs/{zh,en}/…             同步
│     ├─ next.config.mjs
│     └─ package.json                       name: @agore/eval
├─ docs/
│  ├─ merge-plan.md                         保留（盘点 + TanStack 研究）
│  └─ monorepo-plan.md                      本文
└─ redirects/                               不需要了（三域名保留，无 301）
```

说明：

- **不再需要** `redirects/skill|eval` 与旧域名 301（那是合并单域名的产物）；
- `apps/www` 的 `public/_redirects` 原样保留（主站自己的历史规则）；
- `apps/skill`、`apps/eval` 的 `_redirects` 原样保留；
- `packages/docs` 里不要放 `lib/source.ts`（`defineDocs` 的 `dir` 必须相对各 app）。

---

## 5. 迁移步骤（每步都可独立验证，且三站始终可部署）

原则：**先搬代码、后搬内容**；每一步结束，三个站都能构建出 `out/` 并部署。
建议在分支上做，用 spike 的脚本半自动化。

### 阶段 0：基线快照（半天）

1. 三站各构建一次，记录 HTML/URL/OG/搜索索引数量（沿用 merge-plan §2.6 的 263 页基线）。
2. 保存三份 URL 清单：

```bash
for s in agore.dev agore-skill/docs agore-eval/docs; do
  find "$s/out" -name '*.html' \
    | sed "s|$s/out||; s|/index.html$|/|; s|\.html$||" | sort -u > "/tmp/$(basename $(dirname $s))-urls.txt"
done
```

**验证**：三份清单合计 263 条；`apps` 尚未创建。

### 阶段 1：搭 workspace 骨架（半天）

1. 新建根 `package.json`、`pnpm-workspace.yaml`（含 catalog）、`tsconfig.base.json`；
2. 建 `packages/{brand,ui}`，先只搬运文件，不改 app；
3. 在 `apps/www` 原地保留（或先复制到 `apps/www` 再删旧目录，二选一，建议复制后对比）。

**验证**：

```bash
pnpm install
pnpm --filter @agore/www build   # 仍是 11 个 HTML
```

### 阶段 2：www 切入 workspace（1 天）

1. 改 import：`@/components/magicui/*` → `@agore/ui/magicui/*`，
   `@/components/ui/*` → `@agore/ui/ui/*`；
2. `global.css` 改为 `@import '@agore/brand/*'` + `@source '../../../packages/ui/src'`；
3. `next.config.mjs` 加 `transpilePackages`。

**验证**：

```bash
pnpm --filter @agore/www build
find apps/www/out -name '*.html' | wc -l          # 11
grep -c 'brand-mint' apps/www/out/_next/static/chunks/*.css | grep -v ':0'
```

Spike 已证明这一步可行（7.7s，11 个 HTML）。

### 阶段 3：skill 进入 workspace（1–2 天）

1. `apps/skill` 使用 `@agore/ui`（landing 的 magicui）；
2. `components/mdx.tsx` 切到 `@agore/docs/mdx`（Spike 的失败点：不要 re-export
   `MDXProvidedComponents` 这个全局类型）；
3. `next.config.mjs` 加 `transpilePackages: ['@agore/ui','@agore/docs']`。

**验证**：

```bash
pnpm --filter @agore/skill build
find apps/skill/out -name '*.html' | wc -l         # 135
find apps/skill/out/og -name '*.png' | wc -l       # 130
```

Spike 数据：13.7s，135 HTML，130 OG，搜索索引 4.8MB。

### 阶段 4：eval 进入 workspace（1 天）

重复 skill 的步骤，额外注意：

- eval 的 `Terminal` 与 skill 语义不同 → 用 `packages/docs/src/terminal-block.tsx`；
- eval 的 `source.config.ts` 里的 `remarkMermaid` 保留在 app（它属于内容编译）；
- eval 的 `public/docs/**` 资源路径保持 `/docs/...` 不变（独立域名，没有 `/docs/{product}`
  冲突，不需要上一版的 `/assets/eval` 改写）。

**验证**：

```bash
pnpm --filter @agore/eval build
find apps/eval/out -name '*.html' | wc -l          # 123
find apps/eval/out/og -name '*.png' | wc -l        # 118
```

### 阶段 5：内容接入（1–2 天）

按 §3.4.5 选 B（submodule）或 A（直接入库）：

```bash
# B
git submodule add https://github.com/agore-dev/agore-skill vendor/agore-skill
git submodule add https://github.com/agore-dev/agore-eval  vendor/agore-eval
git submodule foreach --recursive 'git lfs install --local && git lfs pull'
pnpm docs:sync

# A
rsync -a ../agore-skill/docs/content/ apps/skill/content/
rsync -a ../agore-eval/docs/content/  apps/eval/content/
```

**验证**：

```bash
find apps/skill/content -name '*.mdx' | wc -l      # 130
find apps/eval/content -name '*.mdx' | wc -l       # 60
file apps/skill/public/demos/help.gif              # 真 GIF，不是 ASCII 指针
```

### 阶段 6：部署切换（半天 + 观察）

1. 新建/复用三个 Pages 项目，Root 与 Output 按 §2.4（推荐 Root=`apps/<app>`、Output=`out`）；
2. 三个域名保持不动，先部署 preview 验证；
3. 生产分支切到 monorepo 的 `main`；
4. 旧的三份仓库构建配置改为“只保留内容 + 不再部署”（若选 B）。

**验证**：

```bash
node scripts/check-urls.mjs --baseline /tmp/www-urls.txt   --base https://agore.dev
node scripts/check-urls.mjs --baseline /tmp/skill-urls.txt --base https://skill.agore.dev
node scripts/check-urls.mjs --baseline /tmp/eval-urls.txt  --base https://eval.agore.dev
```

### 回滚

任何阶段出问题，`git revert` 该阶段提交即可；因为三个域名和 URL 从未变化，
回滚只需要重新部署旧构建。**没有 301、没有内容搬迁（B 方案）时尤其安全。**

---

## 6. 验收标准

**A. 三个域名 URL 一个不少（263 页）**

```bash
find apps/www/out   -name '*.html' | wc -l    # 11（9 个 URL + 404 + _not-found）
find apps/skill/out -name '*.html' | wc -l    # 135（133 + 404 + _not-found）
find apps/eval/out  -name '*.html' | wc -l    # 123（121 + 404 + _not-found）
```

再用阶段 0 的清单逐条请求三个生产域名，断言 200 且标题非空。

**B. 三个 `out/` 都能构建**

```bash
pnpm install --frozen-lockfile
pnpm -r --filter './apps/*' build
test -d apps/www/out && test -d apps/skill/out && test -d apps/eval/out
```

**C. 共享包只改一处**

改 `packages/ui/src/magicui/border-beam.tsx` 的一个 class，重新构建三站，
三个 `out/` 的 CSS 都应出现该 class（Spike 已用两站验证）。

**D. CI 三个 job 全绿**

- `build` job：install + 三次 build + 断链检查；
- `deploy` matrix：3 个 Pages 项目各自成功；
- 任一 app 失败不影响其余 app 的部署（matrix 的 `fail-fast: false`）。

**E. 样式与内容抽查**

```bash
# 共享包样式确实进产物
grep -l 'meteor' apps/www/out/_next/static/chunks/*.css
# LFS 媒体是真文件
file apps/skill/public/demos/help.gif | grep -q GIF
# 文档页数量
find apps/skill/out/en -name '*.html' | wc -l        # 65（含 /en/docs 入口）
```

---

## 7. 需要拍板的决策

1. **内容来源**：
   - **B（推荐）**：子仓库保留 `content/`，submodule + `docs:sync` → `apps/*/content`；
   - **A**：内容直接入库，删掉 submodule 与 sync；最简单，但文档 PR 与产品代码分离。
2. **是否统一 TypeScript 到 5.9.x**：skill/eval 现在是 `7.0.2`，www 是 `5.9.3`；
   monorepo 里建议 catalog 统一（先 5.9.x，验证后再升 7）。
3. **是否现在就上 Turborepo**：Spike 显示不需要；建议等 app 数量或构建时间增长后再引入。
4. **共享 `packages/docs` 的边界**：只共享展示组件，`source.ts`/`source.config.ts` 留各 app
   （本文建议），还是尝试把 `defineDocs` 也参数化共享（风险高，收益低）。

---

## 附：与 merge-plan 的关系

- `docs/merge-plan.md` 的 §1（TanStack 研究）与 §2（三站盘点）仍然有效，可作为迁移时的
  文件清单与数量基线。
- 其 §3 的 URL 方案（合并到 `agore.dev/docs/{skill,eval}` + 旧域名 301）**不再采用**；
  本文的方案保留三个域名、URL 完全不变，因此：
  - 不需要 `redirects/skill|eval` 项目；
  - 不需要 301 映射；
  - 不需要把 eval 资源改写到 `/assets/eval`；
  - 不需要在 `content/docs` 下加 `skill/eval` 产品前缀（各 app 自己就是一棵树）。
- merge-plan 里仍然适用的部分：共享组件清单、LFS 实测、`meta.json`/i18n 结构、
  断链与 sitemap 校验思路。
