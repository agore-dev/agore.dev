# Agore 产物发布：shadcn registry、npm、`/data` 与 `/assets`（T2 三站）

- 状态：**调研 + 可运行 spike，未部署、未改 DNS、未动两个产品仓库**
- 分支：`openchamber/artifact-publishing`（基于 `c5575a8`）
- 日期：2026-12-09
- 结论口径：公共 UI 的源码在 `agore.dev`，通过 **shadcn registry** 发布；文档内容留在各自仓库，按 **T2** 恢复三个站点；`/data` 只发布极小的生态配置，`/assets` 只发布品牌资源，文档配图不跨仓。

---

## 0. 结论（先看这 8 条）

1. **registry 的真实语义是“把源码复制进消费者仓库”**，不是 npm 依赖。`shadcn add` 会写文件、装 npm 依赖、改 CSS，但**不会**在消费者 `package.json` 里留下 `@agore/*` 依赖，也没有版本解析。升级只能重新 `add --overwrite` 或手工 diff。
2. **registry 能发布公共组件，但不能当版本化依赖用**。要固定版本，必须用不可变 URL（本 spike 实现了 `/r/v1/...`）并在消费者侧加 lock/CI；裸 `/r/foo.json` 只适合“跟最新”。
3. **主题可覆盖，但只能发布命名空间 token**。同一个 footer 源码在 skill 构建出 `--primary: var(--brand-mint-ink)`（`#0b6b4b`），在 eval 构建出 `--primary: var(--brand-periwinkle-ink)`（`#5146b8`），证明组件吃 CSS 变量就能保留各站主题色。反过来，**不要把 `--primary`、`--background` 这类核心 token 放进 registry 的 `cssVars`**：实测 `shadcn add` 会把消费者已有的 `--primary` 覆盖成默认值，虽然该站后面的 `:root` 规则又赢了，但这是脆弱的。
4. **推荐“registry + npm 分工”**：React/Next/MDX 组件走 registry（源码可改、Tailwind v4 自动扫到、不引入包版本冲突）；CSS token/typography 走 npm CSS 包（真版本、无扫描问题）；`sitemap/llms/OG` 这类构建辅助代码不要塞 registry，做小 npm 包或直接复制。
5. **`/data` 只值得发布 `ecosystem`（产品注册表 + 全局导航）**。搜索分片、每产品 llms、sitemap、每页 OG 都不该跨仓发布。数据用 `/data/v1/<sha>/...` 不可变路径 + `manifest.json`；消费者把文件 vendored 进仓库并用 lock/hash 校验，**不要在静态导出构建时裸 fetch 可变 URL**。
6. **`/assets` 只值得发布品牌 logo/favicon 这类东西**。文档图、终端 gif、TUI 截图、demo 视频跟文档同仓，跨仓引用会破坏“文档自包含”。registry 的 `files[].content` 是文本，不适合直接发 PNG/GIF；二进制走 npm 包或带 hash 的静态 URL。
7. **拓扑推荐 T2**：hub 保留首页/projects/blog/registry；`skill.agore.dev`、`eval.agore.dev` 各自仓库构建、各自读 `docs/content`。这确实解决“文档更新不自动”，因为内容提交和构建在同一个仓库；反例见 §9.7。
8. **最大风险不是技术，是同步纪律**：registry 复制三份源码后，没有自动升级、没有类型包、没有 semver；必须用版本化 URL + lock + CI 漂移检查，否则“统一”会慢慢退化成三份分叉。另一个实际风险是 `shadcn add` 即使只装本地 registry，也会请求 `https://ui.shadcn.com/r/colors/neutral.json`，完全离线会失败（spike 中真实遇到）。

---

## 1. 基线（2026-12-09 实测）

### 1.1 三个仓库

| 项目 | 仓库/目录 | 分支/状态 | Next / Fumadocs | 包管理器 | 内容 | `public/` |
| --- | --- | --- | --- | --- | --- | --- |
| hub | `agore.dev`（当前 worktree） | `c5575a8` | Next 16.4.6 / fumadocs 16.19.10 | pnpm 10.32.1 | 262 个 sitemap URL、248 个 `.md` | 2.6M |
| skill | `agore-skill/docs` | `main`，clean | Next 16.4.6 / fumadocs 16.19.10 | pnpm 10.32.1 | 130 篇 MDX（65 en + 65 zh） | 996K / 9 文件 |
| eval | `agore-eval/docs` | `main`，clean | Next 16.4.6 / fumadocs 16.19.10 | pnpm（同时有 `package-lock.json`） | 60 篇 MDX（59 zh + 1 en，英文靠 `fallbackLanguage: 'zh'`，共 118 个英文/中文 URL） | 1.4M / 18 文件 |

三个站点都是 `output: 'export'`，Tailwind 4.3.5，没有 `tailwind.config.*`，只有 CSS 入口（`app/global.css`、`app/globals.css`），`components.json` 都是 `style: base-nova`。skill/eval 的 `brand/tokens.css` 与 hub 的 `app/tokens.css` **md5 完全相同**（`8cdcfc05...`），`typography.css` 也相同（`804c59f3...`）。

### 1.2 Hub 当前基线

```bash
$ pnpm build
$ grep -o '<loc>[^<]*' out/sitemap.xml | wc -l
262
$ find out -name '*.html' | wc -l
264
$ find out -name '*.md' | wc -l
248
$ du -sh out
172M
```

`out` 的 172M 里，绝大部分是 248 张文档 OG 图（`/og/docs/{lang}/{product}/.../image.png`），不是代码。

### 1.3 复制内容已经漂移（T2 的直接证据）

```bash
$ diff -rq agore.dev/content/skill agore-skill/docs/content/docs
Files .../en/user/tutorials/first-skill.mdx ... differ
Files .../en/contributor/reference/docs-components.mdx ... differ
Files .../en/contributor/how-to-guides/record-vhs-demos.mdx ... differ
Files .../en/user/how-to-guides/scaffold-templates.mdx ... differ
（zh 另有对应 4 个文件）
```

skill 的差异是**新录制的 `workflow-*` demo** 没有进 hub 副本；eval 的差异更大，除了新增空目录，几乎所有 zh 文档的站内链接都不同：

```diff
- [受测对象](/zh/eval/docs/user/reference/glossary)
+ [受测对象](/zh/docs/user/reference/glossary)
```

也就是说，hub 副本不是“原样复制”，而是被改写成 `/zh/eval/docs/...` 的合并版。**T2 回退时不能把这些副本“同步回去”**，必须以产品仓库里的内容为准，直接删除 hub 副本。

### 1.4 产品仓库当前可以独立构建（已在临时副本验证）

```bash
# 从 agore-skill/docs 复制到临时目录，排除 node_modules/out/.next/.source
$ pnpm install --frozen-lockfile && pnpm build
...
postbuild-export: copied out/llms.mdx/en/** -> out/en/**
postbuild-export: copied out/llms.mdx/zh/** -> out/zh/**
# 退出码 0

$ find out -name '*.html' | wc -l
137        # 含本次 spike 新加的 2 个 /en/spike、/zh/spike；减去后 135
```

```bash
# agore-eval/docs 同样在临时副本构建
$ pnpm install --frozen-lockfile && pnpm build
...
[static-assets] no Git LFS pointer files found in out/
[doc-assets] OK: every referenced /docs/ asset exists in public/ and out/ and is not shadowed by _redirects
# 退出码 0

$ find out -name '*.html' | wc -l
125        # 减去 spike 的 2 个后 123
```

结论：**skill/eval 的站点代码、内容、public 资源都完好，且能直接构建**。恢复三站不需要重写站点，只需要重建 Cloudflare 项目/域名并调整 hub。详见 §9。

---

## 2. shadcn registry 2026 规范（以 `shadcn@4.24.1` / `@shadcn/registry@0.3.1` 为准）

本机实际安装的版本是：

```bash
$ node -p "require('./node_modules/shadcn/package.json').version"
4.24.1
```

schema 在 `node_modules/.pnpm/@shadcn+registry@0.3.1/node_modules/@shadcn/registry/dist/registry/schema.d.ts`。下面只列会影响设计的字段。

### 2.1 `registry.json`（索引）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `$schema` | string | `https://ui.shadcn.com/schema/registry.json` |
| `name` | string | registry 名，例如 `agore` |
| `homepage` | string | 站点主页 |
| `items` | Item[] | 条目列表 |
| `include` | string[] | 2026 新增：把子 `registry.json` 合进来；路径必须相对、不能 `..`，文件名必须叫 `registry.json` |

`include` 适合把 `registry/ui/registry.json`、`registry/mdx/registry.json` 拆开，`shadcn build` 会合并成一份索引。

### 2.2 `registry-item.json`（单条）

公共字段（`registryItemCommonSchema`）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `$schema` | string | `https://ui.shadcn.com/schema/registry-item.json` |
| `extends` | string | 2026 新增：继承另一个 item；本 spike 未用 |
| `name` | string | 必填，消费者用这个名字 |
| `type` | enum | 见 §2.3 |
| `title` / `author` / `description` | string | 展示与搜索 |
| `dependencies` | string[] | npm 依赖，例如 `["lucide-react"]` |
| `devDependencies` | string[] | npm dev 依赖 |
| `registryDependencies` | string[] | 其他 registry item：名字（`button`）或绝对 URL（本 spike 验证） |
| `files` | File[] | `path`（registry 内源路径）、`type`、`target`、`content`（构建时把文件内容内联） |
| `tailwind` | `{config:{content?,theme?,plugins?}}` | **只对 Tailwind v3 有意义**；v4 不再有 JS config，本 spike 未用 |
| `cssVars` | `{theme?,light?,dark?}` | token；`theme` 写进 `@theme`，`light` 写进 `:root`，`dark` 写进 `.dark` |
| `css` | object | 任意 PostCSS-in-JS 规则；本 spike 用 `[data-agore-footer]` 验证 |
| `envVars` | Record<string,string> | 写 `.env` 的变量 |
| `meta` | object | 任意元数据（版本、git sha、分类等） |
| `docs` | string | 文档链接/说明 |
| `categories` | string[] | 搜索分类 |

`registry:base` 额外有 `config`（初始化 preset 的配置）；`registry:font` 额外有 `font`（family/provider/import/variable/weight/subsets/selector/dependency）。

### 2.3 `type` 的 2026 取值与语义

`registryItemTypeSchema` 实际枚举是 **14 个**，不是旧文章里的 9 个：

| type | 消费者落点 | 语义 / 备注 |
| --- | --- | --- |
| `registry:ui` | `components/ui/` | UI 原语（button、badge、logo 等单文件组件） |
| `registry:component` | `components/` | 应用级组件（footer、card、MDX 组件） |
| `registry:lib` | `lib/` | 工具函数、类型、构建 helper |
| `registry:hook` | `hooks/` | React hook |
| `registry:block` | `components/`（文件可带 `target`） | 多文件组合块，可包含页面/路由文件 |
| `registry:file` | 必须写 `target` | 任意文件（CSS、配置、public 资源）；`content` 是文本 |
| `registry:page` | 必须写 `target` | 页面文件；Next app/pages 的 target 会按框架映射 |
| `registry:style` | 改 CSS / `components.json` | 样式 preset（`cssVars` / `css` / `tailwind`），初始化时常用 |
| `registry:theme` | 改 CSS | 只发布主题 token；本 spike 的 `agore-tokens` |
| `registry:example` | `components/` | 示例/演示组件 |
| `registry:item` | 必须每个文件带 `target` | 通用 item，可打包任意文件 |
| `registry:base` | 初始化配置 | base style / preset，带 `config` |
| `registry:font` | 写字体 | 带 `font` 字段，目前 provider 只有 `google` |
| `registry:internal` | 工具内部 | 内部条目，不建议公开消费 |

本 spike 只实测了 `registry:ui`、`registry:component`、`registry:theme`；`registry:file/page/block` 的 target 行为来自 schema 与 CLI 的 target 解析代码，未逐条跑。

### 2.4 消费方式

```bash
# 直接 URL（本 spike 的方式）
npx shadcn@latest add https://agore.dev/r/agore-footer.json

# 命名空间（需在消费者 components.json 的 registries 里配置）
# "registries": { "@agore": "https://agore.dev/r/{name}.json" }
npx shadcn@latest add @agore/agore-footer

# 本地/CI 预览
npx shadcn@latest add <url> --dry-run
npx shadcn@latest add <url> --diff
```

- **绝对 URL 可以**：`registryDependencies` 里写 `https://agore.dev/r/agore-mark.json`，CLI 会递归抓取并安装。spike 的本地服务器日志证明：
  ```text
  GET /r/agore-status-card.json 200
  GET /r/agore-mark.json 200
  ```
- **可以固定版本，但不是 semver**：registry 没有 `@1.2.3` 解析。做法是把版本编进 URL 路径：
  ```text
  https://agore.dev/r/v1/agore-footer.json
  ```
  spike 的 `/r/v1/` 日志：
  ```text
  GET /r/v1/agore-status-card.json 200
  GET /r/v1/agore-mark.json 200
  ```
  也可以用 `components.json` 的 `registries` 里的 `params: { version: "v1" }`，但仍然是 URL 参数，不是包管理器版本。
- `registryDependencies` 可以是 shadcn 内置名（如 `button`）或 URL；**没有版本范围语法**，也没有传递依赖去重/冲突解决，只有按名字去重。

### 2.5 复制语义：对“后续升级”到底意味着什么

spike 的消费者输出：

```text
✔ Checking registry.
✔ Installing dependencies.
✔ Created 2 files:
  - components/ui/agore-mark.tsx
  - components/agore-status-card.tsx
```

消费者 `package.json` 里新增的是 **npm 依赖**，不是 registry 依赖：

```diff
+ "@radix-ui/react-slot": "^1.5.3",
  "lucide-react": "^1.71.0",
```

第二次 add 同样的 item：

```text
ℹ Skipped 2 files: (files might be identical, use --overwrite to overwrite)
  - components/ui/agore-mark.tsx
  - components/agore-status-card.tsx
```

结论：

- registry 是**代码生成器**，不是运行时/构建时依赖；消费者构建完全不依赖 `agore.dev` 可用。
- 升级 = 重新 `add --overwrite`（会覆盖本地修改）或 `add --diff` 后手工合并；没有 `pnpm update`。
- 删除 item 也不会从消费者删除文件；需要手工清理。
- 三份源码会分叉，必须靠 §10 的纪律和 CI 控制，不能靠 registry 自己。

---

## 3. Spike A：在 `agore.dev` 上做静态 registry

### 3.1 加了什么

```text
registry/
  registry.json
  agore-mark/agore-mark.tsx              # registry:ui，纯组件
  agore-footer/agore-footer.tsx          # registry:component，依赖 agore-mark
  agore-status-card/agore-status-card.tsx# registry:component，依赖 agore-mark + npm 包
  agore-tokens/                          # 只有 cssVars/css，registry:theme
app/r/[name]/route.ts                    # /r/<name>.json
app/r/registry.json/route.ts             # /r/registry.json
app/r/v1/[name]/route.ts                 # /r/v1/<name>.json（不可变通道）
app/r/v1/registry.json/route.ts
lib/registry.ts                          # 把 registry.json + 源文件变成静态 JSON
tsconfig.json                            # exclude "registry"（见 3.6）
```

`registry.json` 的四个 item：

- `agore-mark`：`registry:ui`，无依赖，使用 `var(--brand-mint)` / `var(--brand-periwinkle)` / `fill-foreground`。
- `agore-tokens`：`registry:theme`，只发布 `--agore-*` 命名空间 token，外加一条 `css` 规则。
- `agore-footer`：`registry:component`，`registryDependencies: ["https://agore.dev/r/agore-mark.json"]`，只吃 `--primary` / `--background` / `--border` / `--muted-foreground`。
- `agore-status-card`：`registry:component`，`dependencies: ["@radix-ui/react-slot", "lucide-react"]`，`registryDependencies` 指 `agore-mark`。

### 3.2 先用官方 `shadcn build` 验证 manifest

```bash
$ pnpm exec shadcn build registry/registry.json -o /tmp/agore-registry-build
- Building agore-mark...
- Building agore-tokens...
- Building agore-footer...
- Building agore-status-card...
✔ Building registry.
```

输出的 item JSON 带 `$schema`、`files[].content`，说明 manifest 合法。

### 3.3 静态导出

```bash
$ rm -rf out
$ AGORE_REGISTRY_ORIGIN=http://127.0.0.1:4321 pnpm build
...
├   /r/[name]
│   ├ ● /r/agore-mark.json
│   ├ ● /r/agore-tokens.json
│   ├ ● /r/agore-footer.json
│   └ ● /r/agore-status-card.json
├ ○ /r/registry.json
├   /r/v1/[name]
│   ├ ● /r/v1/agore-mark.json
│   ├ ● /r/v1/agore-tokens.json
│   ├ ● /r/v1/agore-footer.json
│   └ ● /r/v1/agore-status-card.json
├ ○ /r/v1/registry.json
...
$ ls out/r
agore-footer.json  agore-mark.json  agore-status-card.json  agore-tokens.json  registry.json  v1
$ grep -o '<loc>[^<]*' out/sitemap.xml | wc -l
262
```

关键点：

- `output: 'export'` 下，动态 route segment 只要带 `.json` 后缀（`generateStaticParams` 返回 `name: "agore-mark.json"`），就会产出真正的 `out/r/agore-mark.json`，不需要 postbuild 复制。
- 新增 registry 路由后 **sitemap 仍是 262**，现有站点行为未变。
- `AGORE_REGISTRY_ORIGIN` 只用于 spike 把绝对依赖指向本地，默认是 `https://agore.dev`；生产构建不需要这个变量。

### 3.4 消费者实测：文件落在哪

消费者是 `agore-skill/docs` 的临时副本（`/private/var/folders/.../opencode/agore-skill-docs-consumer`），它已有 `components.json` 和 Tailwind v4 入口。

```bash
$ npx --yes shadcn@latest add http://127.0.0.1:4321/r/agore-status-card.json
✔ Checking registry.
✔ Installing dependencies.
✔ Created 2 files:
  - components/ui/agore-mark.tsx
  - components/agore-status-card.tsx
```

结论：

- `registry:ui` → `components/ui/agore-mark.tsx`
- `registry:component` → `components/agore-status-card.tsx`
- npm 依赖：`@radix-ui/react-slot` 被安装（`^1.5.3`）；`lucide-react` 已存在，保留消费者版本。
- 没有 `@agore/*` 包依赖，只有源码文件。

### 3.5 Tailwind v4 有没有扫到

消费者 `pnpm build` 成功，构建后的 CSS 里能搜到组件里的独特 class：

```text
13.37px      × 1
.013em       × 3
bg-primary,.bg-primary\/40{background-color:var(--primary)}
```

以及 footer 的 `data-agore-footer` 出现在 `out/en/spike.html`。原因是消费者 `app/global.css` 已有：

```css
@source '../components';
```

registry 把源码写进 `components/`，Tailwind 自动扫到。**这是 registry 相比 npm 包最大的实际优势。**

### 3.6 一个真实的坑：hub 的 `tsc` 会检查 registry 源文件

registry 源文件是面向消费者的，里面会 import `@/components/ui/agore-mark`。在 hub 里这个路径不存在，`pnpm build` 的 TypeScript 阶段直接失败：

```text
registry/agore-status-card/agore-status-card.tsx(4,27): error TS2307:
Cannot find module '@/components/ui/agore-mark' ...
```

处理：`tsconfig.json` 的 `exclude` 加 `"registry"`。registry 源文件的类型检查应该放在消费者（或单独的 registry 包）里，不能混进 hub 的站点类型检查。

### 3.7 另一个真实的坑：CLI 仍然依赖 `ui.shadcn.com`

spike 中多次出现：

```text
Request to https://ui.shadcn.com/r/colors/neutral.json failed,
reason: Client network socket disconnected before secure TLS connection was established
```

即使 item 在本机 `http://127.0.0.1:4321`，`shadcn add` 仍会去 `ui.shadcn.com` 拉 base color。重试后成功，但这说明：

- **完全离线/内网 CI 不能依赖 `shadcn add`**；要离线同步，应该自己抓 item JSON、校验 hash、写文件（或镜像 shadcn 的 colors）。
- 生产消费者不要在每次 build 时跑 `shadcn add`；只在人工升级时跑，构建用已提交的源码。

---

## 4. Spike B：主题可覆盖（同一个 footer，两种主色）

### 4.1 组件约束

`agore-footer` 不写死任何颜色，只用语义 token：

```tsx
className="border-t border-border bg-background"
className="rounded-[13.37px] bg-primary px-6 py-5 text-primary-foreground"
className="text-muted-foreground hover:text-foreground"
```

`agore-mark` 只用 `var(--brand-mint)` / `var(--brand-periwinkle)` / `fill-foreground`。

### 4.2 两个站的构建证据

把同一个 `agore-footer` add 到 skill 和 eval 的临时副本，各自加一个 `/en/spike` 页面渲染它，然后构建：

```bash
# skill consumer
$ pnpm build        # 成功
# eval consumer
$ pnpm build        # 成功
```

skill 构建后的 CSS：

```text
--primary:var(--brand-mint-ink)
--brand-mint-ink:#0b6b4b
.bg-primary,...{background-color:var(--primary)}
```

eval 构建后的 CSS：

```text
--primary:var(--brand-periwinkle-ink)
--brand-periwinkle-ink:#5146b8
.bg-primary,...{background-color:var(--primary)}
```

两边 HTML 都有 `data-agore-footer`，但最终主色分别是 `#0b6b4b`（mint）和 `#5146b8`（periwinkle）。**同一个组件源码，两种主题色，不需要 fork。**

> 说明：这是构建后的 CSS 证据，不是浏览器截图。CSS 变量在运行时解析，但两个站点各自的 `:root` 已经写死不同值，证据是充分的。若需要截图，可在 `pnpm preview` 后用浏览器截 `/en/spike`；本次没有引入浏览器依赖。

### 4.3 `cssVars` / `css` 到底怎么工作

`agore-tokens` 最初的版本在 `light` / `dark` 里放了 `primary` 默认值：

```json
"light": { "primary": "#152d4f", "agore-surface": "#fbfcff" }
```

把它 add 到 eval 消费者后，diff 显示：

```diff
- --primary: oklch(0.205 0 0);
+ --primary: #152d4f;
```

也就是说，**`shadcn add` 会覆盖消费者已有的核心 token**。在本例中 eval 自己的 `:root`（文件后面）又把 `--primary` 改回 `var(--brand-periwinkle-ink)`，所以最终颜色没坏；但如果消费者只有一个 `:root`，默认值就会赢，主题会被改坏。

最终版把 `primary` 从 item 里删掉，只发布命名空间 token：

```json
"cssVars": {
  "theme": { "agore-mint": "#68e0b4", "agore-periwinkle": "#8a8ff0", "agore-ink": "#152d4f" },
  "light": { "agore-surface": "#fbfcff", "agore-primary-soft": "#e7fbf3" },
  "dark":  { "agore-surface": "#0b1017", "agore-primary-soft": "#16342c" }
},
"css": {
  "[data-agore-footer]": { "text-rendering": "optimizeLegibility" }
}
```

add 后：

```text
--agore-mint: #68e0b4;
--agore-periwinkle: #8a8ff0;
--agore-ink: #152d4f;
--color-agore-mint: var(--agore-mint);
...
--agore-surface: #fbfcff;       # :root
--agore-surface: #0b1017;       # .dark
[data-agore-footer] { text-rendering: optimizeLegibility; }
```

而 `--primary` 保持消费者原值（`oklch(0.205 0 0)` 在基础 `:root`，站点规则再覆盖为 periwinkle）。`css` 字段也成功写进了 CSS。

### 4.4 结论：token 发布的规则

1. **核心 token 归消费者所有**：`--primary`、`--primary-foreground`、`--background`、`--foreground`、`--border`、`--muted` 等，registry 不要发布。
2. registry 只发布**命名空间默认值**：`--agore-*`。组件可以用 `var(--agore-x, var(--primary))` 这种 fallback，但默认行为应该跟随消费者的 `--primary`。
3. 消费者要覆盖时，在自己的 CSS 里写同名 `--agore-*`；只要在 registry 写入的位置之后（或 registry 检测到已存在而跳过），就能生效。
4. 不要用 `--overwrite` 来“升级主题”；它会覆盖本地 token。主题变更应该走新的版本/通道，由消费者显式接受。
5. `cssVars.theme` 在 Tailwind v4 下会生成 `--color-*` 到 `@theme inline`；`light`/`dark` 分别写 `:root`/`.dark`。这对 4.3 的证据可见。

---

## 5. Spike C：registry vs npm 包

### 5.1 npm 包 spike 设置

在临时目录建一个 `@agore/ui@0.0.0-spike`：

```json
{
  "name": "@agore/ui",
  "version": "0.0.0-spike",
  "type": "module",
  "sideEffects": false,
  "exports": { ".": { "types": "./src/index.tsx", "default": "./src/index.tsx" } },
  "peerDependencies": { "react": ">=19" }
}
```

组件里有一个独特 class：`rounded-[24.68px]`。

消费者：

```bash
$ pnpm add file:/private/var/folders/.../opencode/agore-ui-npm
$ # next.config.mjs
$ transpilePackages: ['@agore/ui']
```

### 5.2 Tailwind v4 跨包扫描的真实结果

不加 `@source` 时，组件能渲染，但 CSS 里没有它的 class：

```bash
$ grep -rl '24\.68px' out/_next/static/chunks/*.css || echo 'NOT FOUND'
NOT FOUND
```

在消费者 `app/global.css` 加：

```css
@source '../node_modules/@agore/ui/src';
```

重新构建：

```text
.rounded-\[24\.68px\]{border-radius:24.68px}
```

同时：

```bash
$ pnpm types:check
✓ Types generated successfully
```

结论：

- npm 包路线**能用**，类型也通；但 Tailwind v4 不会自动扫 `node_modules`，必须显式 `@source`，否则样式静默丢失。这是最容易漏的坑。
- 如果包发的是编译后 JS，`transpilePackages` 可以去掉；但 `@source` 仍然需要（扫的是源码/类名）。
- `sideEffects: false` + ESM 下，未使用的 `UnusedHeavyCard` 没有进 JS chunk（`grep UnusedHeavyCard` 为空）；但 Tailwind 扫描仍会把未使用组件的 `99.99px` 写进 CSS。**JS tree-shaking 不等于 CSS tree-shaking。**

### 5.3 机制对照

| 维度 | registry（源码复制） | npm 包 |
| --- | --- | --- |
| 交付物 | 源文件写进消费者 `components/` | `node_modules/@agore/ui` |
| 版本 | 无包版本；URL 通道 + lock/CI | semver + lockfile |
| 升级 | `add --overwrite` / 手工 diff | `pnpm update` |
| 类型 | 源码类型，随文件 | `types` / `.d.ts` |
| Tailwind v4 扫描 | 自动（已在 `@source components`） | 需要 `@source '../node_modules/@agore/ui/src'` |
| 依赖冲突 | 消费者自己的 npm 依赖；`dependencies` 只装一次 | peer/transitive 可能多份 React/Radix/Base UI |
| 可修改性 | 高（就是本地源码） | 低（patch/上游改） |
| 二进制资源 | 不适合（`content` 是文本） | 可以 |
| 适用 | 品牌组件、footer/header、MDX 组件 | CSS token、纯 TS helper、需要真版本的库 |

### 5.4 推荐分工

- **组件走 registry**：`AgoreMark`、`AgoreWordmark`、`AgoreFooter`、`AgoreHeader`（抽取后的展示壳）、`AgoreTerminal`/`FileTree`/`VhsDemo` 等。理由：站点是 Next + Fumadocs + Tailwind v4，源码级可改、自动扫 class、不引入包版本矩阵。
- **CSS token/typography 走 npm**：`@agore/brand` 只导出 `tokens.css` / `typography.css`，消费者 `@import '@agore/brand/tokens.css'`。理由：纯 CSS，无 React/Tailwind 扫描问题，真版本，升级简单；三个仓库现在的 `tokens.css` md5 已经相同，适合收口。
- **构建辅助代码走小 npm 包或复制**：`sitemap`、`llms`、OG 生成器约 30–80 行，且和 Fumadocs/站点路由强耦合；不建议塞 registry（`registry:file` 写路由 target 很脆），也不值得为它维护一个大包。可以建 `@agore/docs-kit` 只放纯函数，或先复制 + 测试。
- **不要发 `@agore/ui` React 组件 npm 包（第一阶段）**：会同时引入 React/Radix/Base UI/Fumadocs 版本约束和 `@source` 坑，收益不如 registry。

---

## 6. 组件边界：哪些该出 registry，哪些不该

### 6.1 建议发布（按优先级）

| Item | 源 | 依赖 | 说明 |
| --- | --- | --- | --- |
| `agore-mark` / `agore-wordmark` | `components/brand/logo.tsx` | React；可选 `next/link` | 纯 SVG，吃 brand token；已 spike |
| `agore-footer` | 从 `components/site/site-footer.tsx` 抽展示壳 | React、`next/link`、token | 传入 `columns`/`note`，不依赖 i18n dict/projects；已 spike |
| `agore-header` | 从 `components/site/site-header.tsx` 抽展示壳 | React、`next/link`、`next/navigation`、`lucide-react`、Sheet（Radix Dialog/Base UI） | 传入 nav items；语言/主题切换留在各站，或单独 item |
| `agore-section` / `agore-prose` | `components/site/section-heading.tsx` + typography | React、`cn` | 版式原语，风险低 |
| `agore-live-terminal` | `components/live-terminal.tsx` | 无 npm 依赖（纯 CSS + React） | 三站文件 md5 完全相同，适合 registry:component |
| `agore-terminal` / `agore-terminal-block` | `components/docs/terminal*.tsx` | React、`lucide-react`、`fumadocs-ui`（`useI18n`） | 文档最常用；需决定是否接受 Fumadocs peer |
| `agore-file-tree` | `components/docs/file-tree.tsx` | React、`lucide-react`、`cn` | 低耦合，适合 |
| `agore-vhs-demo` | `components/docs/vhs-demo.tsx` | React、`cn` | 资源仍由站点 `public/demos` 提供，保持文档自包含 |
| `agore-mermaid` | `components/docs/mermaid.tsx` | React、`mermaid`、`next-themes`、`cn` | 体积大、主题耦合；可选，不是第一批 |
| `agore-tokens` | `registry/agore-tokens` | 无 | 只发 `--agore-*`；已 spike |

### 6.2 不建议发布

| 组件/目录 | 原因 |
| --- | --- |
| `components/site/site-footer.tsx` / `site-header.tsx` 原样 | 依赖 `Dictionary`、`projects`、locale 路由、`usePathname`；必须先抽 props 壳 |
| `components/landing/*`、`components/site/home/*` | 产品文案、数据、动画、落地页结构；属于各站 |
| `components/site/project-card.tsx`、`ecosystem-map.tsx`、`faq.tsx`、`open-source-cta.tsx` | 依赖 `projects`/字典/站点路由 |
| `components/site/language-switcher.tsx` | 依赖 `lib/i18n/config` 的 `hideLocale`/locale 列表 |
| `components/site/theme-toggle.tsx` | 小、依赖 `next-themes`；价值低，可留在各站 |
| `components/ui/button.tsx` / `badge.tsx` 通用件 | 消费者已有 shadcn 版本；registry 会覆盖，造成两份 primitives。品牌 variant 可做 wrapper，不要替换 |
| `components/base/*`、`components/magicui/*` | 上游已有 registry/包；除非出现 Agore 专属变体，否则不重复发布 |
| `components/docs/api-key-setup.tsx`、`tui-keymap.tsx` | 目前只有 eval 文档使用，属于单站组件 |
| `components/mdx.tsx`、`components/docs/mdx.tsx` | 这是“站点组件映射”，包含产品差异（skill 用 Terminal、eval 用 TerminalBlock/ImageZoom）；应留在各站，registry 只发被映射的组件 |
| `components/landing/boundary-animation.tsx` / `flow-animation.tsx` | eval 落地页专用 |

### 6.3 Fumadocs 耦合是边界线

`Terminal` 使用 `fumadocs-ui/contexts/i18n`，`CommandTabs` 使用 `fumadocs-ui/components/tabs`，`docs/mdx.tsx` 使用 `fumadocs-ui/mdx`、`files`、`image-zoom`、`steps`、`tabs`、`type-table`。这些组件可以复制，但：

- 不要把它们声明成 `dependencies: ["fumadocs-ui"]`，否则消费者可能装到默认包，而站点用的是 `fumadocs-ui@npm:@fumadocs/base-ui@16.19.10` 别名，版本/实现会错位。
- 推荐在 item 的 `docs`/`meta` 里写“peer: fumadocs-ui 16.19.10 (base-ui alias)”，由消费者自己保证。
- 真正第一批只发不依赖 Fumadocs 的：`AgoreMark`、`AgoreFooter`、`AgoreLiveTerminal`、`AgoreFileTree`、`AgoreVhsDemo`。`Terminal`/`Mermaid`/`CommandTabs` 第二批。

### 6.4 header/footer 的抽取原则

- 组件只接收数据 props：`productName`、`tagline`、`columns`、`navItems`、`locale`、`renderLink`（或约定 `next/link`）。
- 不 import `@/lib/i18n`、`@/lib/projects`、`@/lib/product-config`。
- 外链用 `<a>`，站内用 `next/link`；如果要兼容非 Next，暴露 `LinkComponent` prop。
- 语言切换、主题切换、搜索入口是站点行为，留在各站组合。

---

## 7. 数据产物（`/data/*.json`）

### 7.1 值得发布的清单

| 数据 | 发布？ | 理由 |
| --- | --- | --- |
| 产品注册表（id/name/domain/repo/license/title/description/accent） | **是** | hub `/projects`、`/docs` 和两站生态菜单都需要；很小、变化慢 |
| 全局导航（hub/skill/eval/GitHub 链接） | **是** | 三站共享同一组生态链接；可并入 `ecosystem.json` |
| 搜索分片 | **否** | 每站文档不同，索引必须由本站构建；跨仓发布只会制造陈旧索引 |
| 每产品 `llms.txt` / 每页 `.md` | **否** | 由各站从自己的 content 生成；hub 根 `llms.txt` 只做链接索引 |
| sitemap | **否** | 每个 origin 自己的 sitemap；不能共享 |
| 每页 OG 图 | **否** | 由各站文档标题生成；跨仓会耦合构建 |
| 版本信息 | **可选** | registry 通道/`registry.json` 已有；如果要做“生态版本页”，单独 `/data/v1/versions.json` |

最终建议：只做一个 `ecosystem` 文件（products + nav + 可选 registry channel），不要做“数据平台”。

### 7.2 建议的 `ecosystem` 契约

```json
{
  "schemaVersion": 1,
  "products": [
    {
      "id": "skill",
      "name": "agore-skill",
      "site": "https://skill.agore.dev",
      "repo": "https://github.com/agore-dev/agore-skill",
      "license": "Apache-2.0",
      "title": { "en": "agore-skill — Ship Agent Skills like software", "zh": "..." },
      "description": { "en": "...", "zh": "..." },
      "accent": "mint"
    },
    {
      "id": "eval",
      "name": "agore-eval",
      "site": "https://eval.agore.dev",
      "repo": "https://github.com/agore-dev/agore-eval",
      "license": "MIT",
      "title": { "en": "...", "zh": "..." },
      "description": { "en": "...", "zh": "..." },
      "accent": "periwinkle"
    }
  ],
  "nav": [
    { "label": { "en": "Hub", "zh": "门户" }, "href": "https://agore.dev" },
    { "label": { "en": "Skill", "zh": "Skill" }, "href": "https://skill.agore.dev" },
    { "label": { "en": "Eval", "zh": "Eval" }, "href": "https://eval.agore.dev" }
  ]
}
```

JSON Schema（草案 2020-12）要点：

- `schemaVersion` 用 `const: 1`；破坏性变更升 `2`，路径换 `/data/v2/`。
- `products[].id` 枚举 `skill|eval`；`site` 用 `format: uri`；`license` 必填。
- `additionalProperties: false`，避免“悄悄加字段，消费者不知道”。
- `nav[].label` 必须同时有 `en`/`zh`。

最小 schema：

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://agore.dev/schemas/ecosystem.v1.json",
  "type": "object",
  "additionalProperties": false,
  "required": ["schemaVersion", "products", "nav"],
  "properties": {
    "schemaVersion": { "const": 1 },
    "products": {
      "type": "array",
      "minItems": 2,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["id", "name", "site", "repo", "license", "title", "description", "accent"],
        "properties": {
          "id": { "enum": ["skill", "eval"] },
          "name": { "type": "string", "minLength": 1 },
          "site": { "type": "string", "format": "uri" },
          "repo": { "type": "string", "format": "uri" },
          "license": { "type": "string", "minLength": 1 },
          "title": {
            "type": "object",
            "additionalProperties": false,
            "required": ["en", "zh"],
            "properties": { "en": { "type": "string" }, "zh": { "type": "string" } }
          },
          "description": {
            "type": "object",
            "additionalProperties": false,
            "required": ["en", "zh"],
            "properties": { "en": { "type": "string" }, "zh": { "type": "string" } }
          },
          "accent": { "enum": ["mint", "periwinkle"] }
        }
      }
    },
    "nav": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["label", "href"],
        "properties": {
          "label": {
            "type": "object",
            "additionalProperties": false,
            "required": ["en", "zh"],
            "properties": { "en": { "type": "string" }, "zh": { "type": "string" } }
          },
          "href": { "type": "string", "format": "uri" }
        }
      }
    }
  }
}
```

CI 校验：

```bash
npx --yes ajv-cli@5 validate --strict=true \
  -s schemas/ecosystem.v1.json \
  -d data/ecosystem.v1.json
```

### 7.3 版本与不可变性

**不要**让消费者构建时直接 fetch `https://agore.dev/data/ecosystem.json`：它是可变 URL，今天能构建、明天可能因为上游字段/内容变化而构建出不同站点，甚至上游 500 直接打断两个站的构建。

推荐：

```text
/data/v1/manifest.json
/data/v1/ecosystem.<sha256前12位>.json     # 内容不可变
/data/v1/ecosystem.json                    # 可选：指向最新，仅供人看
```

`manifest.json`：

```json
{
  "schemaVersion": 1,
  "files": {
    "ecosystem": {
      "path": "/data/v1/ecosystem.9f2c1a7b3d4e.json",
      "sha256": "9f2c1a7b3d4e...",
      "schema": "/schemas/ecosystem.v1.json"
    }
  }
}
```

消费者：把 `ecosystem.<sha>.json` **vendored 到仓库**（例如 `data/ecosystem.v1.json`），加 `data.lock.json` 记录 sha；CI 校验 schema + sha。这样构建完全离线、可复现。需要升级时，人工更新文件 + lock，review diff。

如果确实要在构建期 fetch：

- `fetch` 5s 超时，2 次重试；
- 先取 `manifest.json`，再取带 sha 的不可变文件；
- 校验 sha256 和 JSON Schema；
- 本地 `.cache/agore/` 缓存；离线且缓存 miss 时明确失败（不要静默用旧版本）；
- CI 里禁止“跟最新”，必须 pin 到 sha。

### 7.4 运行时 fetch 值不值得

不值得，除非要做“实时产品状态”这种交互。原因：

- 需要 CORS：`Access-Control-Allow-Origin: https://skill.agore.dev, https://eval.agore.dev`（或 `*`，如果数据公开）。
- 缓存头：可变数据 `Cache-Control: public, max-age=300, must-revalidate`；不可变文件 `public, max-age=31536000, immutable`。
- 增加 FOUC/失败态/隐私面；导航和产品名这种数据完全可以在构建期固化。

### 7.5 “agore.dev 改坏了怎么办”

- **发布前**：agore.dev CI 跑 `validate-data`（JSON Schema + 唯一 id + URL 可达性可选），失败不部署。
- **发布后**：不可变 URL 保证已 pin 的消费者不受影响；修复发新的 sha / `v2`，不要覆盖旧文件。
- **Cloudflare 回滚**：Pages 部署可回滚到上一版；但已缓存的 immutable 文件不会变，所以坏文件如果用了新 sha，消费者只要不升级就不会中招。
- **消费者**：CI 的 schema/hash 校验失败就阻断构建，并打印“pin 的 sha 与 registry 不一致，运行 `pnpm agore:sync` 查看 diff”。不要自动升级。

---

## 8. 资源产物（`/assets/*`）

### 8.1 现有清单（hub）

| 路径 | 文件数 | 体积 | 归属 |
| --- | --- | --- | --- |
| `public/docs/diagrams/*.svg` | 7 | 44K | eval 文档图 |
| `public/docs/terminal/*.gif` | 4 | 336K | eval 文档终端录制 |
| `public/docs/tui-*.png` | 2 | 212K | eval 文档截图 |
| `public/demos/*.gif` / `*.mp4` | 8 | 960K | skill 文档 demo |
| `public/agore-logo-dark.png` / `square.png` / `og.png` | 3 | ~292K | 品牌/社交卡 |
| `public/logo-*.svg` / `symbol.svg` / `favicon.svg` / `app-icon.svg` | 5 | ~20K | 品牌 |

`public/docs` 合计 13 个文件、592K；`public/demos` 8 个、960K。它们在 hub 是复制品，源在 eval/skill 仓库的 `public/docs`、`public/demos`（eval 18 文件 1.4M，skill 9 文件 996K）。

### 8.2 共享 vs 自包含

- **共享**：Agore mark/wordmark、favicon、默认 social card（可选）。
- **各站自带**：所有文档配图、终端 gif、TUI 截图、demo 视频、每页 OG。文档必须自包含：`content/` 里的相对图片引用、`public/docs/...` 和文档在同一个仓库；跨仓引用会让“文档更新”重新依赖 hub。
- **不要**把 `public/docs` 或 `public/demos` 发布成 `/assets` 让另外两个站引用。这会把 T2 的“文档自包含”破坏掉。

### 8.3 路径与缓存

如果确实要发布品牌资源：

```text
/assets/<sha256前12位>/logo.svg
/assets/<sha256前12位>/agore-logo-dark.png
```

- `Cache-Control: public, max-age=31536000, immutable`。
- 用内容 hash 路径，而不是 `/assets/logo.svg`；否则每次换图都要清 CDN。
- 不建议用 `/_assets/` 前缀：没有技术必要，`/assets/` 更直观；只要不和 `/docs/` 混淆即可。
- favicon 例外：浏览器/HTML 引用 `/favicon.svg` 这种稳定路径，hash 化需要每次改 HTML，收益低。

### 8.4 registry 不适合发二进制

`registry:file` 的 `content` 是字符串，CLI 按文本写文件。PNG/GIF/MP4 不能直接塞进去（base64 会写出损坏文件，除非消费者额外解码）。所以：

- logo 的 **SVG/React 版本**可以走 registry（`AgoreMark` 内联 SVG，或 `registry:file` 写 `public/logo.svg` 文本）。
- PNG/GIF/OG 走 npm 包（`@agore/brand` 带 assets）或带 hash 的静态 URL。
- 文档图不要发布，留在文档仓库。

---

## 9. 拓扑：T1 / T2 / T3

### 9.1 T1：保持单站

skill/eval 不再是站点，registry/data 只服务未来新站。收益最小：现有 190 篇文档仍然靠复制，漂移继续；而且 hub 每次文档更新都要重新同步。**不选。**

### 9.2 T3：单站保留全部文档 + 两个域名轻量落地页

文档仍在 hub 复制，落地页只是壳。SEO 上会产生重复/薄内容，文档更新仍然不自动，且两个域名没有独立价值。**不选。**

### 9.3 T2：三站（推荐）

- `agore.dev`：hub（首页、projects、blog、docs 入口）+ 公共组件源码 + registry + 根 llms + 品牌资源。
- `skill.agore.dev`：由 `agore-skill/docs` 构建，读同仓库 `content/docs`，保留 130 篇文档、落地页、搜索、llms、OG。
- `eval.agore.dev`：由 `agore-eval/docs` 构建，读同仓库 `content/docs`，保留 118 个文档 URL（59 zh + 59 en fallback）、落地页、搜索、llms、OG。

#### 谁构建

| 站点 | 仓库/根 | 构建 | 输出 | 环境 |
| --- | --- | --- | --- | --- |
| hub | `agore.dev/` | `pnpm build` | `out/` | Node 24 / pnpm 10 |
| skill | `agore-skill/docs` | `pnpm build` | `docs/out/` | `NEXT_PUBLIC_SITE_URL=https://skill.agore.dev` |
| eval | `agore-eval/docs` | `pnpm build` | `docs/out/` | `NEXT_PUBLIC_SITE_URL=https://eval.agore.dev`；建议统一 pnpm 并删掉 `package-lock.json` |

#### URL

```text
https://agore.dev/{en,zh}                       hub
https://agore.dev/{en,zh}/projects
https://agore.dev/{en,zh}/blog/...
https://agore.dev/{en,zh}/docs                  hub 文档入口（链到子域）
https://agore.dev/r/...                         registry
https://skill.agore.dev/{en,zh}                 落地页
https://skill.agore.dev/{en,zh}/docs/...        文档
https://eval.agore.dev/{en,zh}                  落地页
https://eval.agore.dev/{en,zh}/docs/...         文档
```

旧 hub 路径 301：

```text
/en/skill/docs/*  https://skill.agore.dev/en/docs/:splat  301
/zh/skill/docs/*  https://skill.agore.dev/zh/docs/:splat  301
/en/eval/docs/*   https://eval.agore.dev/en/docs/:splat   301
/zh/eval/docs/*   https://eval.agore.dev/zh/docs/:splat   301
/en/skill         https://skill.agore.dev/en              301
/zh/skill         https://skill.agore.dev/zh              301
/en/eval          https://eval.agore.dev/en               301
/zh/eval          https://eval.agore.dev/zh               301
```

`.md` URL 也被 `:splat` 覆盖（`/en/skill/docs/x.md` → `https://skill.agore.dev/en/docs/x.md`）。

#### SEO

- 每个 origin 自己的 `sitemap.xml` / `robots.txt`：hub 已有；skill/eval 目前**没有** `app/sitemap.ts` / `app/robots.ts`，需要补。
- skill 的文档页已有 canonical/hreflang；eval 的文档页目前只有 title/description/OG，需要补 canonical/hreflang（可复用 skill 的写法）。
- 旧 hub 路径 301 到新子域，避免 262 → 10 后大量 404。
- 各站 `metadataBase` 已用 `siteUrl`，设置 `NEXT_PUBLIC_SITE_URL` 即可。
- 不要在两个 origin 同时保留同一篇文档的 200 页面；否则重复内容。

#### 上线成本

- Cloudflare：重新创建两个 Pages 项目，root 分别 `docs`，绑定 `skill.agore.dev` / `eval.agore.dev`；设置环境变量；确认 Git 集成会在 push 时构建。**本次约束不碰 Cloudflare，所以只给步骤，未执行。**
- hub：删除产品子树、改 301、改 sitemap/llms/docs 入口、去掉 postbuild。
- 产品站：补 sitemap/robots/canonical，接 registry，保留自己的 `_redirects`。
- 预计：工程 1–2 天 + 运维/观察 1 天；主要是 301 与 SEO 观察。

### 9.4 回退的逐文件/逐目录删除清单（hub）

已在临时副本 `agore-hub-t2` 实际删除并构建通过。

**删除**

| 路径 | 文件数 | 体积 | 原因 |
| --- | --- | --- | --- |
| `app/[lang]/[product]/**` | 7 | 28K / 365 行 | 产品落地页、docs layout、llms、search 全部回产品站 |
| `app/llms.mdx/[...path]/route.ts` | 1 | — | 只为文档 `.md` 生成 |
| `app/og/docs/[lang]/[product]/[...slug]/route.tsx` | 1 | — | 248 张文档 OG 回产品站 |
| `content/skill/**` | 151（130 mdx + 21 meta） | 824K | 源在 `agore-skill/docs/content/docs` |
| `content/eval/**` | 77（60 mdx + 17 meta） | 444K | 源在 `agore-eval/docs/content/docs` |
| `public/docs/**` | 13 | 592K | eval 文档资源，回 eval |
| `public/demos/**` | 8 | 960K | skill demo，回 skill |
| `components/landing/**` | 4 | 64K | 产品落地页组件，回产品站 |
| `lib/sources.ts` | 1 | — | Fumadocs docs source |
| `lib/docs-shared.ts` | 1 | — | 文档/landing 共用常量 |
| `lib/layout.shared.tsx` | 1 | — | 只被产品 docs layout 使用 |
| `lib/i18n/docs.ts` | 1 | — | 只被 `layout.shared` 使用 |
| `scripts/postbuild-export.mjs` | 1 | — | 只复制 `out/llms.mdx/**`；删除后不改 build script 会失败（见下） |

**修改**

- `package.json`：`build` 从 `next build && node scripts/postbuild-export.mjs` 改为 `next build`。
- `app/sitemap.ts`：删除 `products` / `getDocsSource` 循环；只保留 hub 页面。
- `app/llms.txt/route.ts`：4 个链接改为子域（`https://skill.agore.dev/llms.txt` 等）。
- `app/[lang]/(hub)/docs/page.tsx`：`href` 从 `/${lang}/${product}/docs` 改为 `https://${product}.agore.dev/${lang}/docs`。
- `public/_redirects`：加 §9.3 的 8 条 301。
- `components/mdx.tsx`：可保留，但 eval 分支不再需要；建议简化为 blog 用的最小映射。
- `README.md`：URL 表更新。

**保留**

- `app/[lang]/(hub)/**`（首页、projects、docs 入口、blog）
- `app/llms.txt`、`app/sitemap.ts`、`app/robots.ts`、`app/manifest.ts`
- `content/blog/**`
- `components/brand/**`、`components/ui/**`、`components/base/**`、`components/magicui/**`、`components/docs/**`（registry 源）
- `components/site/**`（hub 自己用；其中 footer/header 后续抽 registry）
- `lib/blog.ts`、`lib/product-config.ts`、`lib/projects.ts`、`lib/i18n/**`、`lib/shared.ts`、`lib/registry.ts`
- `public/agore-logo-*.png`、`public/logo-*.svg`、`symbol.svg`、`favicon.svg`、`app-icon.svg`、`og.png`
- `registry/**`、`app/r/**`

**验证**

```bash
# 临时副本
$ rm -rf app/[lang]/[product] app/llms.mdx app/og/docs content/skill content/eval \
         public/docs public/demos components/landing \
         lib/sources.ts lib/docs-shared.ts lib/layout.shared.tsx lib/i18n/docs.ts
$ # 改 package.json build -> next build；改 sitemap/llms/docs 链接
$ pnpm build
$ grep -o '<loc>[^<]*' out/sitemap.xml | wc -l
10
$ find out -name '*.html' | wc -l
12
$ du -sh out
20M
```

如果忘记改 `package.json`，会在 postbuild 阶段失败：

```text
postbuild-export: no out/llms.mdx directory was generated
Error: ENOENT ... out/llms.mdx
```

这是回退步骤里最容易漏的一处。

### 9.5 hub 剩下什么

- 10 个 sitemap URL：`/{en,zh}`、`/{en,zh}/projects`、`/{en,zh}/docs`、`/{en,zh}/blog`、2 篇博客。
- 12 个 HTML（含 404/根跳转）；`out` 从 172M 降到 20M。
- registry 10 个 JSON（4 item × 2 通道 + 2 索引）。
- 公共组件源码 + 品牌资源 + 博客 + 生态配置。
- 不再有：产品落地页、产品文档、文档搜索分片、248 张文档 OG、产品 llms。

### 9.6 刚才合并的工作有多少作废

- 按 sitemap：262 里 **252 个**（4 个产品落地 + 248 篇文档）移出 hub。
- 按内容：190 篇 MDX 副本、21 个资源文件、7 个产品路由文件、4 个 landing 组件删除。
- 仍然有效：品牌 tokens/typography、共享 UI 组件、hub 首页/projects/blog、docs 入口、根 llms、搜索/OG/llms 的生成思路（可复用）、registry。
- 粗略判断：**合并专用工作里约 60–70% 回退**；设计系统、博客、hub 和 registry 是净保留。回退不是“重写”，因为两个产品仓库的站点代码从未删除。

### 9.7 T2 是不是真正解决“文档更新不自动”

**是，在以下前提下：**

- 文档提交在产品仓库自己的 `content/docs`；
- 该仓库的 Cloudflare Pages/CI 在 push 时自动构建；
- hub 不再保留同一篇文档的副本或代理；
- 产品站不跨仓引用 hub 的文档资源。

证据：两个产品仓库当前 clean、`pnpm build` 通过（§1.4）；hub 副本已经漂移（§1.3），说明复制链路确实不可靠。

**反例（T2 不解决的情况）：**

1. 产品站没有自动构建（Pages 项目没重建、CI 关闭、只在本地手动 deploy）——内容更新仍然不会上线。
2. 文档仍通过 submodule、定时复制、GitHub API 拉取进入站点——仍然有同步链路和延迟。
3. hub 保留 `/en/skill/docs/*` 的副本或 200 代理——SEO 重复 + 继续漂移。
4. 产品站引用 `https://agore.dev/assets/docs/...` 或 hub 的图片——文档不再自包含，hub 改动会打断产品站。
5. 想要“一个搜索搜三个站”——T2 不会自动提供；需要独立搜索服务/索引，不能靠共享搜索分片。

---

## 10. 复制语义下的同步纪律（最重要）

### 10.1 升级方式

```bash
# 1) 看 diff
npx shadcn@latest add https://agore.dev/r/v1/agore-footer.json --diff

# 2) 确认后覆盖（会覆盖本地修改）
npx shadcn@latest add https://agore.dev/r/v1/agore-footer.json --overwrite

# 3) 更新 lock
pnpm agore:lock
```

- **不要**用裸 `/r/agore-footer.json` 做 CI 的固定源；它随时可能变。用 `/r/v1/`。
- 破坏性变更发 `/r/v2/`；`v1` 文件不再修改。
- 本地定制不要直接改生成文件：在外面包一层 `SiteFooter`，生成文件只做“上游同步”。

### 10.2 漂移检查（最小可行脚本）

在消费者仓库放 `scripts/check-agore-registry.mjs` + `agore.lock.json`。核心逻辑：

1. 读 lock：`origin`、`version`、每个 item 的目标文件、上游 sha、本地 sha。
2. 拉 `origin/r/version/name.json`；
3. 按 `files[].type` 映射目标路径（`registry:ui` → `components/ui/<basename>`，`registry:component` → `components/<basename>`，`registry:lib` → `lib/`，`registry:hook` → `hooks/`，有 `target` 用 `target`）；
4. 同时比较“上游内容 hash”和“本地文件 hash”；
5. 任一不同 → 退出 1，打印文件与 hash。

实测（在 skill 消费者临时副本）：

```text
$ node scripts/check-agore-registry.mjs --update
updated .../agore.lock.json

$ node scripts/check-agore-registry.mjs
ok: 2 registry item(s) match http://127.0.0.1:4321/r/v1

$ printf '\n// local edit\n' >> components/agore-footer.tsx
$ node scripts/check-agore-registry.mjs
- agore-footer: local file edited components/agore-footer.tsx
  (33dd48f0... -> ac7e4541...)
exit=1

$ cp /tmp/footer.bak components/agore-footer.tsx
$ node scripts/check-agore-registry.mjs
ok: 2 registry item(s) match http://127.0.0.1:4321/r/v1
```

CI 用法：

```yaml
- run: node scripts/check-agore-registry.mjs
```

误报/噪音：

- **本地有意修改生成文件** → 会报；约定“生成文件只读”，定制写 wrapper。
- **消费者 alias 不是 `@/`** → `shadcn add` 会改写 import，导致上游 content hash ≠ 本地 hash；脚本应先做 alias 归一化（把 `@/components` 等替换成配置值再 hash）。本 spike 两个消费者都是 `@/`，所以 hash 相同。
- **上游在同一 `v1` 下改了内容** → 会报；这是故意的，说明不可变性被破坏，应该发新版而不是覆盖。
- **只改 npm `dependencies`** → 脚本只比较文件，不比较依赖；需要额外比较 item 的 `dependencies` 与 `package.json`（可作为第二阶段）。
- 正常 PR 的噪音很低：只有 agore.dev 发版或有人改生成文件时才失败。

### 10.3 agore.dev 侧发布纪律

- 每个 item 加 `meta: { version, gitSha, builtAt }`（`meta` 是任意对象；`builtAt` 不要参与 hash 比较）。
- `registry.json` 里保持 `items` 顺序稳定，便于 diff。
- CI：`shadcn build` 必须成功；对 `registry/**/*.tsx` 跑消费者类型检查（或单独的 registry 包），不要只依赖 hub 的 `tsc`（已 exclude）。
- 发布后跑一次“消费者 dry-run”：`npx shadcn add <url> --dry-run`。

---

## 11. 分阶段执行（可独立验证）

### 阶段 0：基线（半天）

```bash
pnpm install --frozen-lockfile
pnpm build
grep -o '<loc>[^<]*' out/sitemap.xml | wc -l   # 262
```

记录 skill/eval 的 `git status`、`pnpm build` 结果。

### 阶段 1：registry 上线（1–2 天）

- 把本 spike 的 `registry/`、`app/r/**`、`lib/registry.ts` 合入。
- 只发第一批：`agore-mark`、`agore-footer`、`agore-live-terminal`、`agore-file-tree`、`agore-vhs-demo`。
- 在 skill/eval 的临时分支各跑一次 `add`，确认落点、Tailwind class、build。
- 给 item 加 `meta.version`/`gitSha`；打 `/r/v1/`。
- 先不删 hub 的文档，保持可回退。

### 阶段 2：T2 hub 瘦身（1 天）

- 按 §9.4 删除/修改；本地 `pnpm build` 断言 262 → 10。
- 加 8 条 301；用本地 `serve out` 验证旧路径 301 到子域（Cloudflare `_redirects` 只在 Pages 生效，本地可用 `wrangler pages dev` 或部署 preview）。
- 更新 README/llms/docs 入口。

### 阶段 3：产品站恢复（1 天）

- Cloudflare 重建 Pages 项目（不在本次约束内执行）。
- 设置 `NEXT_PUBLIC_SITE_URL`，确认 `pnpm build`/`out`。
- 补 `app/sitemap.ts` / `app/robots.ts`；eval 补 canonical/hreflang。
- 接 registry（第一批 + tokens）。
- 保留各自 `_redirects`（skill 根 `/`→`/en`；eval 旧 `/docs` 规则）。

### 阶段 4：数据/资源收口（1 天）

- 建 `ecosystem.v1.json` + schema + `manifest.json` + sha 路径。
- 消费者 vendored + `data.lock.json` + CI schema/hash 校验。
- 品牌 logo 若要共享：React SVG 走 registry；PNG 走 `@agore/brand` 或 `/assets/<sha>/`；文档图不动。

### 阶段 5：清理与观察（1 天 + 2 周）

- 删除 hub 旧副本、旧 postbuild、旧搜索分片。
- 观察 301、canonical、sitemap 收录、404。
- 两周后删除旧 redirect 规则（如果确认没有流量）。

---

## 12. 风险、回滚与“这套方案不能解决什么”

### 12.1 风险表

| 风险 | 影响 | 缓解 | 回滚 |
| --- | --- | --- | --- |
| registry 三份源码漂移 | 三站 UI 不一致 | `/r/v1/` + lock + CI 漂移脚本；生成文件只读 | 重新 `add --overwrite` 或回退消费者 commit |
| `shadcn add` 覆盖本地 token/文件 | 主题被改坏 | 核心 token 不发；用 `--diff`；`--overwrite` 需 review | 恢复消费者 CSS/文件 |
| `shadcn add` 依赖 `ui.shadcn.com` | 离线/内网 CI 失败 | 构建不跑 add；离线用自研 fetch+写文件；镜像 | 重试/切网络；不阻塞构建 |
| Tailwind v4 不扫 npm 包 | 样式静默缺失 | npm 包必须 `@source`；构建后 grep 独特 class | 加 `@source` 重构建 |
| registry 无 semver | 升级不可控 | 版本化 URL + lock | pin 旧 URL |
| 数据可变 URL | 构建不可复现 | 不可变 sha 路径 + vendored + schema | pin 旧 sha |
| T2 301/SEO 出错 | 流量/收录下降 | 8 条规则 + sitemap + canonical；preview 验证 | 回滚 `_redirects`/Pages 部署 |
| 产品站 CI 未接 | 文档仍不自动更新 | 检查 Pages Git 集成/构建钩子 | 手动 deploy 过渡 |
| 跨仓引用文档图 | 文档不自包含 | 禁止；图跟文档同仓 | 把资源复制回产品站 |
| registry 发二进制 | 文件损坏 | 只发文本/React SVG；二进制走 npm/URL | 改用 npm/静态资源 |

### 12.2 这套方案不能解决什么

- **不能自动升级**：registry 是复制，不是依赖；没有 `pnpm update`。
- **不能保证三站视觉完全一致**：消费者可以改源码、改 Tailwind 配置、改 token；registry 只提供默认实现。
- **不能解决文档同步**：那是 T2 的职责，不是 registry。T2 也需要自动构建才能成立。
- **不能提供统一搜索**：搜索索引必须每站构建；要跨站搜索得另做服务。
- **不能保证类型安全跨仓库**：registry 没有类型包/版本约束；npm 包才有。
- **不能替代 npm 的发布/审计/安全更新**：registry 没有 CVE 通知、没有依赖树。
- **不能把二进制资源优雅地放进 registry**：`content` 是文本。
- **不能让静态导出站在运行时拉数据**：`output: export` 没有 server；数据必须构建期固化。
- **不能消除重复代码**：只是把“复制内容”换成“复制组件”，且组件复制是可控的、文档复制是不可控的。

---

## 13. 未验证 / 限制

- 没有在 Cloudflare 上重建 Pages、绑域名、验证 301；受任务约束。
- 没有真正发布 npm 包到 npmjs/GitHub Packages/pkg.pr.new；npm spike 用 `file:` 本地包验证了安装、类型、Tailwind 扫描和构建。
- 没有测试 shadcn 命名空间 `@agore/...` 的 `components.json` 配置；已测试绝对 URL 和 `registryDependencies` 绝对 URL。
- 没有测试 `registry:file/page/block` 的实际落点；只读了 schema 和 CLI target 解析代码。
- 没有做浏览器截图；主题证据是构建后的 CSS + HTML。
- 没有测试 `--overwrite` 对本地定制文件的完整行为；只验证了默认 add 的 skip 和 token 覆盖。
- 没有验证 `include` 拆分 registry；本 spike 用单文件 `registry.json`。
- 没有量化 registry 消费者 CI 在 alias 非 `@/` 时的误报率；脚本需要 alias 归一化。

---

## 附录 A：本 spike 的关键命令

```bash
# 1) hub 基线
cd agore.dev
pnpm install --frozen-lockfile
pnpm build
grep -o '<loc>[^<]*' out/sitemap.xml | wc -l        # 262

# 2) 校验 registry manifest
pnpm exec shadcn build registry/registry.json -o /tmp/agore-registry-build

# 3) 静态导出（本地依赖指向 127.0.0.1）
AGORE_REGISTRY_ORIGIN=http://127.0.0.1:4321 pnpm build
ls out/r

# 4) 起本地静态服务 + 消费者 add
python3 -m http.server 4321 -d out &
cd /private/var/folders/.../opencode/agore-skill-docs-consumer
npx --yes shadcn@latest add http://127.0.0.1:4321/r/agore-status-card.json
npx --yes shadcn@latest add http://127.0.0.1:4321/r/v1/agore-footer.json --overwrite

# 5) 消费者构建 + Tailwind 证据
pnpm build
grep -o '13\.37px\|\.013em' out/_next/static/chunks/*.css | sort | uniq -c
grep -o -- '--primary:[^;}]*' out/_next/static/chunks/*.css | tail -2

# 6) npm 包 spike
cd /private/var/folders/.../opencode/agore-skill-docs-consumer
pnpm add file:/private/var/folders/.../opencode/agore-ui-npm
# 不加 @source：grep 24.68px -> NOT FOUND
# 加 @source '../node_modules/@agore/ui/src'：构建后出现 .rounded-\[24\.68px\]
pnpm types:check

# 7) T2 hub 瘦身验证
cd /private/var/folders/.../opencode/agore-hub-t2
rm -rf app/[lang]/[product] app/llms.mdx app/og/docs content/skill content/eval \
       public/docs public/demos components/landing \
       lib/sources.ts lib/docs-shared.ts lib/layout.shared.tsx lib/i18n/docs.ts
# package.json build -> next build；改 sitemap/llms/docs 链接
pnpm build
grep -o '<loc>[^<]*' out/sitemap.xml | wc -l        # 10
```

## 附录 B：registry 字段速查

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "agore-footer",
  "type": "registry:component",
  "title": "Agore footer",
  "description": "...",
  "dependencies": ["lucide-react"],
  "devDependencies": [],
  "registryDependencies": ["https://agore.dev/r/v1/agore-mark.json"],
  "files": [
    {
      "path": "registry/agore-footer/agore-footer.tsx",
      "type": "registry:component",
      "target": "components/agore-footer.tsx",
      "content": "..."
    }
  ],
  "tailwind": { "config": { "content": [], "theme": {}, "plugins": [] } },
  "cssVars": {
    "theme": { "agore-mint": "#68e0b4" },
    "light": { "agore-surface": "#fbfcff" },
    "dark": { "agore-surface": "#0b1017" }
  },
  "css": { "[data-agore-footer]": { "text-rendering": "optimizeLegibility" } },
  "meta": { "version": "v1", "gitSha": "..." },
  "docs": "https://agore.dev/r/v1/agore-footer.json",
  "categories": ["brand", "layout"]
}
```

`files[].content` 由 `shadcn build`/本仓库的 `lib/registry.ts` 在构建时内联；消费者只读 `content`。`tailwind.config` 对 Tailwind v4 无效，保留仅为了兼容 v3 消费者。
