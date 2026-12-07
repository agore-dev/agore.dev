# Agore 三站合并方案（agore.dev / skill.agore.dev / eval.agore.dev）

> **已被 `docs/monorepo-plan.md` 取代（URL 与仓库形态部分）。** 本文保留作为三站盘点与
> TanStack 参考实现研究；新方向是独立域名 + monorepo，不合并到单域名，因此 §3.2 的
> 方案 a/b/c 与 §3.3 的 301 映射不再执行。共享组件、数量基线、LFS 与校验思路仍可参考。

- 状态：**研究与设计稿，未改动任何站点代码或内容**
- 目标仓库：`/Users/yufei/workspace/github/agore-dev/agore.dev`
- 参考实现：<https://github.com/TanStack/tanstack.com>（本地克隆于
  `/private/var/folders/4z/cwzzkq857rld3k2ssf3631yw0000gn/T/opencode/tanstack-ref`，
  下文路径均相对该仓库根）
- 本文所有数量均来自 2026-12-07 对三个工作副本的实际统计（含已存在的 `out/` 导出产物）

---

## 0. 执行摘要

**结论：推荐 URL 方案 (a) —— 一个构建、一个主站 Pages 项目（外挂两个纯 301 项目）、三个域名；
文档统一到 `agore.dev/{lang}/docs/{skill,eval}/…`，产品落地页为 `/{lang}/skill`、`/{lang}/eval`；
旧域名保留为纯 301 重定向层。**

理由（详见 §3.2）：

1. 三个站现在已经是同一套设计系统（`brand/tokens.css`、`components/magicui/*` 六个文件
   md5 完全一致），合并的技术阻力主要在内容路径，不在样式。
2. 两站的文档 URL 与合并后的 URL 只差一个 `skill/` / `eval/` 前缀，**每站 4 条通配 301
   （两个语言 × 文档/落地页）就能覆盖全部 248 个旧文档 URL**，不需要逐页重定向表。
3. 方案 (b)（同产物 + 多域名重写）在 `output: 'export'` 下没有干净的实现：Cloudflare Pages
   的 `_redirects` 不能按 Host 匹配、200 代理只支持站内相对路径，按 Host 改写必须引入
   Pages Functions 或边缘 Worker，等于给纯静态站点加一层运行时，并且会制造重复内容。
4. 方案 (c)（一个仓库三次构建）风险最低，但收益也只有一半；建议仅作为回退路径或过渡阶段。

合并后基线：**263 个页面 URL**，与当前三站合计 263 个持平。4 个产品落地页对应原有 4 个
落地页；减少 2 个旧入口（skill 的 `/` 语言选择器、eval 的 `/` 根跳转），新增 2 个 `/docs` 总入口；
248 篇文档只是 URL 加前缀。

需要用户拍板的 5 件事见 §4，其中第 1 条（内容放在哪、怎么进入 agore.dev）会决定第 2 阶段的
全部实现方式，必须在动手前确定。

---

## 1. 参考实现拆解：TanStack/tanstack.com

### 1.1 仓库角色：一个站点，而不是三个

`tanstack.com` 是**单一站点、单一部署**（Cloudflare Workers，`wrangler.jsonc`：
`main: src/server.ts` + `assets` binding），承载十几个库的文档、博客、商店、账号体系。
它没有为每个库建站，也没有把文档复制进主仓库。

关键点：**文档正文不在 tanstack.com 仓库里，而在每个库自己的仓库**（例如
`TanStack/query` 的 `docs/` 目录）。主站通过 GitHub 在运行时读取内容。

### 1.2 内容与每库配置

- 库的元数据：`src/libraries/libraries.ts` + `src/libraries/types.ts`
  （`id`、`repo`、`latestVersion`、`availableVersions`、`defaultDocs`、`docsRoot`、
  `sitemap.includeDocsPages`、`handleRedirects` 等）。这是“per-library config”的核心。
- 文档目录（在库仓库内）：`docs/config.json` + `docs/**/*.md`。`config.json` 的 schema
  公开在主站仓库：`tanstack-docs-config.schema.json`。字段：
  - `sections[].label`、`sections[].children[]`（`label`、`to`、`badge`、`addedAt`、
    `updatedAt`、`tab`）
  - `sections[].frameworks[]`：同一节下的框架差异页
  - `sections[].collapsible` / `defaultCollapsed`
  - `tab` 枚举：`home | get-started | tutorial | guides | api | examples`
- 读取与校验：`src/utils/config.ts`
  - `getTanstackDocsConfig` 是一个 TanStack Start server function，从
    `https://raw.githubusercontent.com/{repo}/{branch}/{docsRoot}/config.json` 拉取
  - 用 valibot 校验，失败抛 `Invalid docs/config.json file`
  - 响应头：`Cache-Control: public, max-age=0, must-revalidate`、
    `Cloudflare-CDN-Cache-Control: public, max-age=300, stale-while-revalidate=300`、
    `Cache-Tag: docs-config:all,docs-config:{repo},docs-config:{repo}:{branch}`
- 内容文件本身：`src/utils/documents.server.ts` + `src/utils/cache.server.ts`，缓存到 R2
  （`wrangler.jsonc` 的 `GITHUB_CONTENT_CACHE`），并有 GitHub API 预算控制。

**可借鉴**：`config.json` 的“节 → 子项”模型、schema 单独发布、按 repo/branch 做缓存标签。
**不可照搬**：运行时拉 GitHub。我们是 `output: 'export'`，没有运行时；等价方案是构建期
materialize 内容 + 静态 `meta.json`（见 §3.4）。

### 1.3 路由与 URL 形态

- 路由文件：`src/routes/_library/$libraryId/$version.docs.$.tsx`（catch-all），
  加上 `$version.docs.framework.$framework.$.tsx`（框架变体）。
- URL：`/{libraryId}/{version}/docs/{docsPath}`，例如
  `/query/latest/docs/framework/react/overview`。
- `latest` 是别名：`getBranch(library, version)` 把 `latest` 映射到 `library.latestVersion`
  对应的分支（`v5` → `main`）。
- 版本不是内容副本，而是 **git 分支**：`availableVersions: ['v5','v4','v3']`。
- 旧版本页面若在 latest 仍存在，canonical 指向 `/latest`（loader 里的
  `canonicalPathOverride`），并输出 `<link rel="alternate" type="text/markdown"
  href=".../docs/x.md?framework=react">`。
- 未命中时 308 重定向（`buildDocsRedirectHref`），不是 302。

**可借鉴**：`/{product}/docs/{path}` 的层级、`latest` 别名、canonical 收敛。
**等价方案**：`/docs/{product}/{path}`（见 §3.2）。

### 1.4 侧边栏、导航、面包屑、上一页/下一页

- 侧边栏：`src/components/LibraryLayout.tsx` 的 `useMenuConfig`
  - 先拼“本地菜单”（Home / Examples / Contributors / NPM Stats / GitHub / Discord）
  - 再把 `config.sections` 映射成 `MenuItem[]`，按当前 framework 过滤
    `section.frameworks`
  - 每个子项带 `badge`（core / react / solid…），用于在侧边栏标注来源框架
  - 再经 `getTabbedMenuConfig` / `getActiveDocsNavTabId`（`src/utils/docsNavTabs.ts`）
    分组到 Home / Get Started / Tutorial / Guides / API / Examples 标签页
- 面包屑：`src/utils/docs-breadcrumbs.ts`，固定三级
  `Libraries > {Library.name} > {doc.title}`，由路由 loader 数据生成，不由内容生成
- 上一页/下一页：`LibraryLayout.tsx` 把菜单拍平成 `internalFlatMenu`，按当前 URL 的
  index 取 `[index-1]` / `[index+1]`，渲染 `DocNavigationCard`（`Previous` / `Next`）
- “New / Updated” 小标签：`config.json` 里的 `addedAt` / `updatedAt`，7 天内显示
- 文档新鲜度：`src/utils/docs-freshness.ts` + `docs-freshness.md`

**可借鉴**：菜单是“配置驱动”的，不是文件系统猜的；上下页来自菜单顺序而不是字母序。
**等价方案**：Fumadocs 的 `meta.json` 就是这份配置，`pages` 数组决定顺序，`DocsPage`
自带上下页；面包屑用 `DocsLayout` 的树。

### 1.5 MDX 能力

`docs-info.md` 是作者手册，`src/components/markdown/MdComponents.tsx` 是组件表：

- GitHub 风格提示：`> [!NOTE] 自定义标题`（支持 NOTE/TIP/WARNING/CAUTION）
- 代码块：```` ```tsx title="app.tsx" ````，标题变成文件标签
- 文件标签页：`<!-- ::start:tabs variant="files" -->` 包住连续代码块
- 包管理器标签：`variant="package-manager"`，`mode` 支持
  `install | dev-install | local-install | create | custom`，行内 `react: ...` 前缀做框架
  过滤，输出 npm/yarn/pnpm/bun 四套命令
- Bundler 标签：`variant="bundler"`，`# Vite` / `# Rsbuild` 作为分节
- 框架内容块：`<!-- ::start:framework -->` + `# React` / `# Solid` 分节，同一份内容多处复用
- 可执行示例：`LiveExample`、`ClientExampleDocEmbed`、`InteractiveSandbox`、
  `sandboxes-info.md`
- 代码块：`src/components/markdown/CodeBlock.tsx` / `CodeBlockView.tsx`（复制、行高亮、
  语言图标）
- 编辑链接：`src/components/markdown/MarkdownContent.tsx:173`
  `https://github.com/{repo}/edit/{branch}/{filePath}`
- 复制整页 Markdown：`CopyPageDropdown`（`MarkdownContent.tsx` 里 lazy 加载）
- 反馈：`DocFeedbackProvider` / `DocFeedbackFloatingButton`（带账号与数据库，属于主站业务，
  不是文档基础设施）

**可借鉴**：提示语法、代码块标题、文件/包管理器/框架三种标签页、编辑链接、复制整页。
**不可照搬**：反馈系统（依赖账号/DB）。**等价方案**：Fumadocs 自带 Callout/Tabs/Files/
Steps/TypeTable/ImageZoom/CodeBlock 复制 + `ViewOptionsPopover`（编辑/查看 Markdown）。

### 1.6 搜索

- 服务端托管索引：Algolia（`algoliasearch` + `react-instantsearch`，见 `package.json`）
- 入口：`src/components/SearchModal.tsx`（cmdk + InstantSearch），
  共享逻辑在 `src/components/SearchShared.tsx`
- 维度过滤：`LibraryRefinement` / `FrameworkRefinement`，即按库、按框架收窄
- schema 里的 `docSearch` 字段已废弃（`tanstack-docs-config.schema.json` 中标注
  `deprecated`），索引配置集中在 `SearchModal.tsx`

**可借鉴**：按产品维度过滤、跨库统一入口。
**等价方案**：Fumadocs 静态搜索（`createFromSource(...).staticGET`）一次性导出索引，
浏览器本地查；索引体积见 §3.6。Algolia 可作为后续可选升级。

### 1.7 llms.txt / sitemap / OG / robots / 重定向

- `src/routes/llms[.]txt.ts` → `generateLlmsTxt()`（`src/utils/llms.ts`）
  - 根 `llms.txt` **只是索引**，按库分组给链接，明确说明“完整语料太大，根级
    `/llms-full.txt` 返回同一份索引”
  - 每个库另有 `/{lib}/{version}/llms.txt`（`$version.llms[.]txt.ts`）
  - 缓存头：`Cache-Control: public, max-age=0, must-revalidate` +
    `Cloudflare-CDN-Cache-Control: public, max-age=86400, stale-while-revalidate=86400`
- `src/routes/sitemap[.]xml.ts` → `src/utils/sitemap.ts`
  - 条目来自 **docs manifest**（GitHub tree），不是手写列表
  - 只收 `isHighValueDocsSlug` 通过的文档页，避免把每个版本都塞进 sitemap
  - 带 `lastModified`（取自 git 提交时间）
- OG：`src/routes/api/og/**` + `wrangler.jsonc` 的 `services: [{ binding: 'OG', service:
  'tanstack-og' }]`，独立的 OG 渲染 worker
- robots：`src/routes/robots[.]txt.ts`
- 重定向：
  - 内容 frontmatter `redirect_from: [/framework/react/overview, ...]`
  - 中央表：`src/utils/redirects.ts`、`src/utils/docs-redirects.ts`
  - 运行时 308（`resolveDocsRedirectFromPaths`）
  - `docs-info.md` 明确要求：重定向写在**保留下来的页面**上，用绝对路径，不要重复

**可借鉴**：根 llms 只做索引 + 每产品一份全文；sitemap 从内容清单生成；redirect_from
数据模型。
**等价方案**：构建期生成 `out/_redirects`（Pages 上限 2100 条，其中动态 100 条）；
llms 用 Fumadocs 的 `llms()` + `filter` 按产品切分。

### 1.8 多版本与 i18n

- 多版本：**支持**，靠分支 + URL 里的 `{version}`，内容不复制。
- i18n：**不支持**。`src/routes/__root.tsx:387` 写死 `<html lang="en">`，没有语言路由、
  没有 hreflang。TanStack 的文档只有英文。

**结论**：i18n 部分不能参考 TanStack，继续沿用我们现有的 Fumadocs i18n
（`parser: 'dir'`，`hideLocale: 'never'`，显式 `/en`、`/zh`），并把两套配置合并成一套。

### 1.9 构建与部署

- 构建：Vite + TanStack Start（`vite.config.ts`、`tsr.config.json`），内容用
  `@content-collections/core`（`content-collections.ts`，只处理博客）
- 部署：Cloudflare Workers（`wrangler.jsonc`），静态资源走 `assets` binding，
  文档正文缓存 R2，OG/聊天/Starter 是独立 service，cron 触发器
- 质量门：`scripts/check-sitemap.ts`（抓 sitemap 每个 URL，断言 200、恰好一个 canonical、
  canonical 匹配、无 noindex）、`scripts/check-docs-menu-links.ts`（校验 config.json 里的
  菜单链接都指向真实文件）、`tests/`（按功能分目录的集成测试）

**可借鉴**：`check-sitemap` / `check-docs-menu-links` 的思路，直接演化成我们的
`scripts/check-links.mjs` 与 `scripts/check-sitemap.mjs`（见 §3.10）。

### 1.10 机制对照表

| TanStack 机制 | 真实实现 | 我们的等价方案 | 是否照搬 |
| --- | --- | --- | --- |
| 内容在库仓库，主站运行时拉取 | GitHub raw + R2 缓存 | 子模块 + 构建期同步进 `content/docs` | 改造 |
| 每库 `docs/config.json` | valibot 校验，sections/frameworks | 每产品 `meta.json` + `lib/docs/products.ts` | 概念照搬 |
| URL `/{lib}/{version}/docs/{path}` | 路由 `$version.docs.$` | `/docs/{product}/{path}` | 概念照搬 |
| 侧边栏配置驱动 | `useMenuConfig` | Fumadocs `meta.json` + root folder | 等价 |
| 产品/框架切换 | library 菜单 + framework 选择器 | root folder `root: "product"` | 等价 |
| 面包屑 | Libraries > Library > Doc | `DocsLayout` 树 + 自定义 | 等价 |
| 上一页/下一页 | 菜单拍平取相邻项 | `DocsPage` 内置（按 `meta.pages`） | 等价 |
| MDX 提示/标签页/框架块 | 自定义 remark 变换 | Fumadocs Callout/Tabs/Files/Steps | 等价 |
| 编辑链接 / 复制 Markdown | `MarkdownContent` | `ViewOptionsPopover` + `MarkdownCopyButton` | 等价 |
| 搜索 | Algolia 托管 | Fumadocs 静态索引（可选升级 Algolia） | 等价 |
| `llms.txt` | 根索引 + 每库全文 | 根索引 + 每产品 `llms.txt` / `llms-full.txt` | 照搬 |
| `sitemap.xml` | 从 docs manifest 生成 | 从 `source.getPages()` 生成 | 照搬 |
| OG 图 | 独立 worker service | `fumadocs-ui/og` 构建期逐页生成 | 等价 |
| `redirect_from` + 308 | frontmatter + 中央表 | 构建期写 `_redirects`（301） | 改造 |
| 多版本 | git 分支 | 暂不需要；需要时用 `[version]` 动态目录 | 暂不实现 |
| i18n | 无 | Fumadocs i18n（en 默认，zh 回退） | 自建 |
| 部署 | Workers + R2 + services | 单个 Cloudflare Pages 静态项目 | 简化 |

---

## 2. 三站现状盘点

### 2.1 总览

| 项目 | agore.dev | skill.agore.dev | eval.agore.dev |
| --- | --- | --- | --- |
| 仓库/目录 | `agore.dev/`（独立仓库） | `agore-skill/` → 站点在 `docs/` | `agore-eval/` → 站点在 `docs/` |
| Next / Fumadocs | Next 16.4.6；`fumadocs-core` 16.19.8 + `fumadocs-mdx` 15.6.4；**无 fumadocs-ui** | Next 16.4.6；`fumadocs-core` 16.19.10 + `fumadocs-mdx` 15.6.5 + `fumadocs-ui@npm:@fumadocs/base-ui@16.19.10` | 同 skill |
| 导出 | `output: 'export'`，`images.unoptimized` | `output: 'export'`（未设 `images`） | `output: 'export'` + `images.unoptimized` |
| 包管理 | pnpm（`pnpm-lock.yaml`） | pnpm（`pnpm-lock.yaml`，Node ≥24） | **npm**（`package-lock.json`） |
| 内容 MDX | 2（1 篇博客 × en/zh） | 130（65 × en/zh） | 60（zh 59 + en 1 个占位） |
| `meta.json` | 2 | 21 | 17 |
| 导出 HTML 文件 | 11 | 135 | 123 |
| 真实页面 URL | 9 | 133 | 121 |
| `public/` 文件 / 体积 | 11 / 328K | 9 / 964K | 17 / 1.3M |
| `content/` 体积 | 16K | 824K | 440K |
| `out/` 体积 | 12M | 69M | 77M |
| OG 图 | 1 张静态 `/og.png` | 130 张（`/og/docs/{lang}/**/image.png`） | 118 张（`/og/docs/{lang}/**/image.png`） |
| 搜索 | 无 | `/api/search`（静态，4.76MB raw / 920KB gzip） | `/api/search.json`（静态，5.20MB raw / 876KB gzip） |
| llms | 无 | `/llms.txt` 21.5KB、`/llms-full.txt` 508KB、逐页 `.md` | `/llms.txt` 10.4KB、`/llms-full.txt` 496KB、`/llms.mdx/.../content.md` |
| sitemap / robots | 有（`app/sitemap.ts`、`app/robots.ts`） | **无** | **无** |
| 部署 | Cloudflare Pages（Git 集成） | Cloudflare Pages（root `docs`） | Cloudflare Pages（root `docs`，npm） |
| 静态资源约定 | LFS：`artwork/*.png` ×2、`public/{agore-logo-dark,agore-logo-square,og}.png`（共 5） | LFS：`docs/public/demos/*.{gif,mp4}`（共 8） | LFS：`demo/demo.gif`、`docs/public/demo.gif`、`docs/public/docs/terminal/*.gif` ×4、`docs/public/docs/tui-*.png` ×2（共 8） |

### 2.2 agore.dev（主站）

**路由树**（`agore.dev/app/`，14 个文件）：

```
app/[lang]/layout.tsx                     语言布局：metadata、hreflang、JSON-LD、Providers
app/[lang]/not-found.tsx
app/[lang]/(home)/layout.tsx + page.tsx   首页（生态地图、项目卡、FAQ、CTA）
app/[lang]/(site)/layout.tsx              SiteHeader + SiteFooter
app/[lang]/(site)/projects/page.tsx       项目列表
app/[lang]/(site)/blog/page.tsx           博客列表
app/[lang]/(site)/blog/[slug]/page.tsx    文章
app/[lang]/(site)/blog/rss.xml/route.ts   RSS
app/global.css                            637 行，已用 brand tokens
app/manifest.ts / robots.ts / sitemap.ts
app/providers.tsx                         next-themes ThemeProvider
```

**内容**：`content/blog/{en,zh}/introducing-agore.mdx` + `meta.json`，各 1 篇。
博客 schema 在 `lib/blog.ts`：`title/description/date/author/role/tags/readingTime/featured`，
`en`、`zh` 各一个 `defineDocs` + `loader`（`baseUrl: '/en/blog'` / `'/zh/blog'`），**没有用
Fumadocs i18n**。

**i18n**：`lib/i18n/config.ts`，`locales = ['en','zh']`，默认 `en`，
`localePath()` 强制前缀，`htmlLang.zh = 'zh-CN'`。字典在 `lib/i18n/{en,zh}.ts`。

**域名与硬编码**：

- `lib/projects.ts`：`domain: 'skill.agore.dev'` / `'eval.agore.dev'`，`url: https://…`
- `lib/i18n/en.ts:150,245-246`、`lib/i18n/zh.ts:151,242-243`：文案里写死两个域名
- 共 7 个文件提及这两个域名

**重定向**（`public/_redirects`）**有一个必须处理的冲突**：

```
/docs            /en/projects    308      ← 合并后必须删除，否则所有新文档页被 308 走
/docs/*          /en/projects    308      ← 同上
```

**部署**：README 明确 Cloudflare Pages，`pnpm build` = `next build` + `scripts/postbuild.mjs`
（目前只把 `public/404.html` 复制到 `out/`）。仓库内**没有 `.github/`**，靠 Pages Git 集成。

### 2.3 agore-skill / docs

**路由树**（14 个文件）：

```
app/(entry)/layout.tsx + page.tsx                     / 语言选择器（卡片式）
app/[lang]/(home)/layout.tsx + page.tsx               产品落地页（632 行，Copy 字典在文件内）
app/[lang]/docs/layout.tsx                            DocsLayout + root folders
app/[lang]/docs/[[...slug]]/page.tsx                  文档页（含 MarkdownCopyButton / ViewOptionsPopover）
app/api/search/route.ts                               staticGET 静态索引
app/llms.txt/route.ts / llms-full.txt/route.ts
app/llms.mdx/[...path]/route.ts                       逐页 markdown（generateStaticParams）
app/og/docs/[lang]/[...slug]/route.tsx                OG（fumadocs-ui/og）
app/icon.svg / global.css
```

**内容树**：`content/docs/{en,zh}/{user,contributor}/{tutorials,how-to-guides,reference,explanation}/`，
每语言 65 篇，结构完全镜像；`user/meta.json`、`contributor/meta.json` 都是
`"root": true`（用户文档 / 贡献者文档两个 root folder）。顶层**没有** `meta.json`。

**frontmatter**：只有 `title`、`description`（130/130）。

**MDX 自定义组件**（`components/mdx.tsx`）：`Terminal`、`TerminalLine`、`CommandTabs`、
`FileTree`、`FileTree.File`、`FileTree.Folder`、`VhsDemo`、`Mermaid`，
外加 fumadocs 的 `Steps/Step/Tabs/Tab/TypeTable`。
使用次数：`TerminalLine` 228、`Card` 94、`Terminal` 90、`FileTree.*` 136、`Mermaid` 26、
`Tab` 24、`Callout` 10、`TypeTable` 10、`VhsDemo` 12。

**资源**：`public/demos/{create,help,inspect,lint-release}.{gif,mp4}`（8 个，全部走 Git LFS——
`agore-skill/.gitattributes` 末尾是 `docs/public/demos/*.gif|mp4 filter=lfs`；注意不要被
“skill 不走 LFS”的旧印象误导，`git lfs ls-files` 实测为 8 个），`VhsDemo` 固定拼
`/demos/{name}.gif|mp4`；内容里**没有** `![]()` 图片。

**链接**：158 个相对 `.mdx` 链接（`../reference/cli.mdx#anchor`、`./x.mdx`），6 个外链，
0 个站内绝对链接。靠 `createRelativeLink(source, page)` 解析。
存在一个坏链：`references/guide.md`（`extend-the-docs.mdx` 里）。

**i18n**：`lib/i18n.ts`，`{ defaultLanguage: 'en', languages: ['en','zh'],
hideLocale: 'never', parser: 'dir' }`；`lib/layout.shared.tsx` 里有整份中文 UI 翻译字典
（约 60 条）和生态菜单（三个项目）。

**构建后处理**：`scripts/postbuild-export.mjs` 把 `out/llms.mdx/{en,zh}/**` 复制到
`out/{en,zh}/**`，使 `/en/docs/x` 同时有 `/en/docs/x.md`。

**CI**：`agore-skill/.github/workflows/ci.yml` 的 `docs` job：
`pnpm --dir docs install --frozen-lockfile` + `pnpm --dir docs build`，`lfs: true`。

### 2.4 agore-eval / docs

**路由树**（11 个文件）：与 skill 基本相同，差异：

- 没有 `(entry)` 语言选择器（`/` 由 `_redirects` → `/en`）
- `app/llms.mdx/docs/[[...slug]]/route.ts`（路径前缀不同，产出 `/llms.mdx/docs/{lang}/…/content.md`）
- `app/api/search.json/route.ts`
- 文档页**没有** `MarkdownCopyButton` / `ViewOptionsPopover`
- `app/[lang]/docs/layout.tsx` 显式传了 `tabs`（用户文档 / 贡献者文档）

**内容树**：`content/docs/zh/` 完整 59 篇（`user/` 与 `contributor/` 两个 root folder，
`user` 下还有 `how-to-guides/{benchmarks,evaluate,operate}`、`reference/{config,runtime}`）；
`content/docs/en/` 只有 1 篇 `index.mdx`，靠 `fallbackLanguage: 'zh'` 生成 59 个英文 URL
（内容是中文）。

**frontmatter**：`title`、`description`、`icon`（59/60，Lucide 图标名）。

**MDX 自定义组件**（`components/mdx.tsx`）：`Terminal`、`Mermaid`、`ApiKeySetup`、
`TuiKeymap`、`Files/File/Folder`、`ImageZoom`、`Step(s)/Tab(s)`；`img` 默认换成 `ImageZoom`。
另有 `components/landing/{boundary-animation,flow-animation}.tsx` 用于落地页。

**remark 插件**（`source.config.ts`）：`remarkMdxFiles`、`remarkMermaid`
（把 ```` ```mermaid ```` 变成 `<Mermaid chart="…" />`，共 10 处），
`rehype-code` + `transformerIcon()` + 自定义 `transformerDefaultTitle()`
（无 `title` 的代码块按语言自动加标题）。

**资源**：`public/docs/{diagrams,terminal}/*` + `public/docs/tui-*.png`（13 个），
内容里 13 处 `<img src="/docs/...">`；`public/demo.gif` 被 `en/index.mdx` 引用 1 次。

**链接**：382 个站内绝对链接，几乎全是 `/zh/docs/...`（`glossary` 一个目标出现 161 次），
21 个外链，0 个相对链接。

**构建脚本**：`scripts/check-static-assets.mjs`（检测 Git LFS 指针）、
`scripts/check-doc-assets.mjs`（断言 `/docs/<file>` 引用存在、未被 `_redirects` 规则遮蔽）、
`scripts/render-diagrams.mjs`。

**CI**：`agore-eval/.github/workflows/ci.yml` 调 `./dx docs-build`（`mise.toml` 封装）。

### 2.5 三站之间的引用

| 位置 | 内容 |
| --- | --- |
| `agore.dev/lib/projects.ts:21-34` | 两个产品的 `domain` + `url` |
| `agore.dev/lib/i18n/{en,zh}.ts` | “访问 skill.agore.dev / eval.agore.dev” 文案、footer 域名行 |
| `agore-skill/docs/lib/layout.shared.tsx:92-105` | 生态菜单三条外链（含自身域名） |
| `agore-skill/docs/app/[lang]/(home)/page.tsx:612-620` | 落地页 footer 链接 |
| `agore-eval/docs/lib/layout.shared.tsx:27-40` | 生态菜单三条外链 |
| `agore-eval/docs/app/[lang]/(home)/page.tsx:359-367` | 落地页 footer 链接 |
| `agore-skill/docs/lib/shared.ts:13` | `siteUrl` 默认 `https://skill.agore.dev` |
| `agore-eval/docs/lib/shared.ts:14` | `siteUrl` 默认 `https://eval.agore.dev` |

### 2.6 数量基线（验收用）

```
agore.dev      ：9 个 URL（/、/en、/zh、projects×2、blog×2、post×2）
skill          ：133 个（130 文档 + /en /zh 落地页 + / 语言选择器）
eval           ：121 个（118 文档 + /en /zh 落地页 + / 根跳转）
合计           ：263
OG 图          ：248（130 + 118）
搜索索引       ：2 份，9.96MB raw / 1.80MB gzip
llms-full      ：2 份，约 1.0MB
```

合并后目标：**263 个页面 URL** = 9（主站，含 `/`）+ 4（`/en|zh/skill|eval` 落地页）
+ 130（skill 文档，入口变 `/docs/skill`）+ 118（eval 文档，入口变 `/docs/eval`）
+ 2（新的 `/en|zh/docs` 总入口）。
总量持平：减少 2 个旧入口（skill 的 `/` 语言选择器、eval 的 `/` 根跳转），
新增 2 个 `/docs` 总入口；每一篇文档 URL 都只是加前缀，不增不减。

---

## 3. 合并方案

### 3.0 内容进入站点的时机：为什么不能照搬 TanStack 的运行时拉取

TanStack 的链路（§1.2）是：**GitHub raw/API → server function → R2 缓存 → Workers 在请求时渲染**。
它能成立的前提是站点有运行时：`wrangler.jsonc` 里 `main: src/server.ts`、`assets` binding、
R2 bucket `GITHUB_CONTENT_CACHE`，内容按 `repo:branch:path` 做缓存键，还能用 Cache-Tag
精准失效（`src/utils/config.ts`、`src/utils/documents.server.ts`）。

我们的前提正相反：三个站都是 `output: 'export'`，`next build` 之后只有 `out/` 下的静态文件，
没有 server function、没有中间件、也没有“按请求读 GitHub”的能力。Cloudflare Pages 同样不会
在请求时执行我们的代码（除非专门引入 Functions/Worker，那就是 §3.2 的方案 b）。

所以在“一个仓库 + 静态导出”的约束下，内容进入站点的**唯一时机是构建期**：

1. 构建开始前，把两份 `docs/content/`（以及 LFS 媒体）materialize 到本地磁盘；
2. `fumadocs-mdx` 在编译期把它们变成 `.source` 与页面树；
3. `next build` 产出静态 HTML，CDN 只分发 `out/`。

三种内容方案（§4 决策 1 的 A/B/C/D）差别只在“第 1 步怎么做”：submodule（钉 commit）、
GitHub API/raw（钉 sha 或跟分支）、或直接入库。TanStack 的 R2 缓存层我们不需要——
构建产物本身就是缓存。

#### 实测：LFS 文件通过 GitHub HTTP 端点拿到的是什么

这一条决定 D 是否可行。2026-12-07 用三个真实仓库的 LFS 文件实测（`git lfs ls-files`
确认对象是 LFS），结果如下：

| 端点 | 非 LFS 文件 | LFS 文件 |
| --- | --- | --- |
| `raw.githubusercontent.com/{repo}/{sha}/{path}` + `Authorization: Bearer $TOKEN` | 200，真实内容（skill `index.mdx` 3,291 B） | **200，但只有 130–134 B 的指针文本**（`version https://git-lfs.github.com/spec/v1`） |
| `api.github.com/repos/{repo}/contents/{path}` + `Accept: application/vnd.github.raw` | 同 raw | **指针**（agore.dev `public/og.png` → 130 B） |
| `media.githubusercontent.com/media/{repo}/{sha}/{path}`（public 仓库） | 真实内容 | **真实内容**（noto-emoji 的 LFS ttf → 147,882,884 B，无需 token） |
| `media.githubusercontent.com/media/...`（private 仓库） | — | **404**（`Bearer`、`token`、`?token=`、Basic 都试过，均 404） |
| Contents API JSON 的 `download_url`（带短时签名 token） | — | **真实内容**（og.png 81,988 B；eval `tui-overview.png` 101,500 B） |
| `api.github.com/repos/{repo}/tarball/{sha}` | 真实内容 | **指针**（skill `help.gif` 131 B） |

三仓的 LFS 现状（`git lfs ls-files` 实测，**skill 并不是不走 LFS**）：

| 仓库 | LFS 文件数 | 具体路径 | 站点是否需要 |
| --- | --- | --- | --- |
| `agore.dev` | 5 | `artwork/*.png` ×2、`public/{agore-logo-dark,agore-logo-square,og}.png` | 需要 3 个（public） |
| `agore-skill` | 8 | `docs/public/demos/*.gif` ×4、`*.mp4` ×4 | 全部需要（VhsDemo） |
| `agore-eval` | 8 | `demo/demo.gif`、`docs/public/demo.gif`、`docs/public/docs/terminal/*.gif` ×4、`docs/public/docs/tui-*.png` ×2 | 需要 7 个 |

结论：

- **D 在“媒体走 LFS”的前提下可行，但不能用 raw/Contents raw/tarball 直接拿媒体**，
  三种可行路径：
  1. 逐个 LFS 资源调 Contents API 取 `download_url` 再下载（每个文件 1 次 API 调用；
     站点需要的约 18 个媒体 → 18 次，远低于 5,000/h 限额）；
  2. 用 `git clone --depth 1` + `git lfs pull`（需要凭据；本质上是“不入 submodule 的 clone”）；
  3. 把两个产品仓库改成 public，然后用 `media.githubusercontent.com/media/...`（无需 token）。
- **private 仓库的 raw 必须带 token**，所以 D 无论如何都要在 CI 配一个只读 token；
- 如果坚持“媒体也走 LFS 且仓库保持 private”，D 的复杂度主要来自 LFS 分支判断
  （哪些路径是指针、哪些是文本），而不是下载本身。

### 3.1 目标仓库结构

`←` 标注来源；`新增` 表示本仓库新写；`同步` 表示由子模块在构建期物化。

```
agore.dev/
├─ app/
│  ├─ [lang]/
│  │  ├─ layout.tsx                        改：Providers → RootProvider（i18n + 静态搜索）
│  │  ├─ not-found.tsx                     保留
│  │  ├─ (home)/
│  │  │  ├─ layout.tsx                     保留
│  │  │  └─ page.tsx                       保留
│  │  ├─ (site)/
│  │  │  ├─ layout.tsx                     保留（SiteHeader / SiteFooter）
│  │  │  ├─ projects/page.tsx              改：外链 → 站内 /{lang}/skill|eval
│  │  │  ├─ blog/…                         保留
│  │  │  ├─ skill/page.tsx                 新增 ← agore-skill/docs/app/[lang]/(home)/page.tsx
│  │  │  └─ eval/page.tsx                  新增 ← agore-eval/docs/app/[lang]/(home)/page.tsx
│  │  └─ (docs)/
│  │     └─ docs/
│  │        ├─ layout.tsx                  新增：DocsLayout + baseOptions
│  │        └─ [[...slug]]/page.tsx        新增 ← 两站 docs/[[...slug]]/page.tsx 合并
│  ├─ api/search/route.ts                  新增 ← skill 的 app/api/search/route.ts
│  ├─ llms.txt/route.ts                    新增：总索引（产品 + 博客）
│  ├─ llms-full.txt/route.ts               新增 ← skill 版（覆盖全站）
│  ├─ llms.mdx/[...path]/route.ts          新增 ← skill 版（统一逐页 .md）
│  ├─ og/docs/[lang]/[...slug]/route.tsx   新增 ← skill 版（i18n 感知）
│  ├─ sitemap.ts                           改：加入全部文档页 + hreflang
│  ├─ robots.ts                            改：sitemap host 指向 agore.dev
│  ├─ manifest.ts / providers.tsx / global.css   改（CSS 引入 fumadocs-ui）
│  └─ icon.svg / favicon 等                保留
├─ content/
│  ├─ blog/{en,zh}/…                       保留，不动
│  └─ docs/
│     ├─ en/
│     │  ├─ index.mdx                      新增：文档总入口（选择产品）
│     │  ├─ meta.json                      新增：{ pages: ["index","skill","eval"] }
│     │  ├─ skill/                         同步 ← vendor/agore-skill/docs/content/docs/en
│     │  │  ├─ meta.json                   子仓库新增：{ title, root: "product", pages: [...] }
│     │  │  ├─ index.mdx user/ contributor/
│     │  └─ eval/                          同步 ← vendor/agore-eval/docs/content/docs/en
│     └─ zh/                               同上
├─ vendor/
│  ├─ agore-skill/                         git submodule（只读，pin 到 commit）
│  └─ agore-eval/                          git submodule
├─ lib/
│  ├─ docs/
│  │  ├─ i18n.ts                           新增：统一 i18n（en 默认，zh 回退）
│  │  ├─ source.ts                         新增：单个 defineDocs + loader
│  │  ├─ products.ts                       新增：产品注册表（从 lib/projects.ts 扩展）
│  │  ├─ components.tsx                    新增：产品感知的 MDX 组件映射
│  │  ├─ llms.ts                           新增：按产品切分的 llms 实例
│  │  └─ redirects.ts                      新增：重定向表 → 构建期写 _redirects
│  ├─ projects.ts                          改：加上 landingPath / docsPath / repo / contentDir
│  ├─ i18n/{config,dictionaries,en,zh}.ts  改：文案去域名、加“文档”入口
│  └─ …
├─ components/
│  ├─ docs/                                新增 ← 两站 components/ 去重后
│  │  ├─ terminal.tsx                      skill 版（更完整）
│  │  ├─ terminal-block.tsx                eval 版（纯 pre，改名保留）
│  │  ├─ mermaid.tsx                       skill 版（主题感知、useId、错误兜底）
│  │  ├─ file-tree.tsx command-tabs.tsx vhs-demo.tsx    skill 版
│  │  └─ api-key-setup.tsx tui-keymap.tsx                eval 版
│  ├─ magicui/                             保留（6 个文件与两站逐字节一致）
│  ├─ ui/                                  并入 bento-grid、shimmer-button、animated-shiny-text 等
│  └─ product/{skill,eval}/                新增 ← 落地页专用（boundary-animation 等）
├─ public/
│  ├─ demos/…                              同步 ← agore-skill/docs/public/demos（路径不变）
│  ├─ assets/eval/…                        同步 ← agore-eval/docs/public/{docs/*,demo.gif}
│  ├─ _redirects                           改：删除 /docs 规则，加旧端点映射
│  └─ 404.html / og.png / 品牌资源          保留
├─ redirects/
│  ├─ skill/_redirects + index.html        新增：旧域名 301 项目（无构建）
│  └─ eval/_redirects + index.html         新增：同上
├─ scripts/
│  ├─ docs-sync.mjs                        新增：子模块 → content/docs + public 物化
│  ├─ postbuild.mjs                        改：404 + 逐页 .md + _redirects 合并
│  ├─ snapshot-urls.mjs                    新增：导出 URL 基线
│  ├─ check-urls.mjs                       新增：旧 URL → 301 → 200
│  ├─ check-links.mjs                      新增：静态 HTML 内部链接断链检查
│  └─ check-sitemap.mjs                    新增：sitemap 全量 200 + canonical（学 TanStack）
├─ .github/workflows/deploy.yml            新增：submodule + LFS + build + checks + deploy
└─ docs/merge-plan.md                      本文
```

### 3.2 路由与 URL 设计：三个候选

#### 方案 a（推荐）：统一到 `agore.dev` 的 `/docs/{product}`

- 产品落地页：`/{lang}/skill`、`/{lang}/eval`
- 文档：`/{lang}/docs`（总入口）、`/{lang}/docs/skill/…`、`/{lang}/docs/eval/…`
- 博客与主站保持 `/{lang}/…`
- 实现：**一个** `next build` → 一个 `out/` → 一个 Cloudflare Pages 项目（`agore.dev`）；
  `skill.agore.dev`、`eval.agore.dev` **不指向这个构建**，而是各自指向一个只有 301 规则的
  静态项目（见 §3.7），避免同一 HTML 在多个 Host 返回 200 造成重复内容。
- 旧 URL 处理：301

  | 旧 | 新 |
  | --- | --- |
  | `skill.agore.dev/en` | `agore.dev/en/skill` |
  | `skill.agore.dev/en/docs/<p>` | `agore.dev/en/docs/skill/<p>` |
  | `skill.agore.dev/en/docs/<p>.md` | `agore.dev/en/docs/skill/<p>.md` |
  | `eval.agore.dev/zh/docs/<p>` | `agore.dev/zh/docs/eval/<p>` |
  | `eval.agore.dev/en/docs/<p>` | `agore.dev/en/docs/eval/<p>` |
  | `eval.agore.dev/docs/<p>`（无前缀旧链） | `agore.dev/zh/docs/eval/<p>` |

  全部是**前缀映射**：每站 4 条通配规则（`/{lang}/docs/*`、`/{lang}` 落地页），
  外加若干端点规则，不需要 248 条逐页规则。

- 成本：最低。1 套依赖、1 个 lockfile、1 次构建、1 个搜索索引、1 套 CI。
- 外链：所有深链 301 到新地址，权重传递；旧域名不再是独立索引目标。
- SEO：canonical 统一到 `agore.dev`，hreflang 用 `en`/`zh`/`x-default`；
  旧域名排名会在数周内迁移，期间两条 URL 并存是正常现象。
- 风险：短期排名波动；机器端点（`/llms.mdx/...`、`/api/search.json`）路径变化。

#### 方案 b：同一构建产物 + 多域名 + 重写

- 设想：`skill.agore.dev`、`eval.agore.dev` 指向同一个 Pages 项目，用重写让
  `/en/docs/user` 命中构建产物里的 `/en/docs/skill/user`。
- 为什么在纯静态导出下不成立：
  1. Cloudflare Pages 的 `_redirects` **不区分 Host**（官方文档：Domain-level redirects ❌），
     且“Redirects are always followed, regardless of whether an asset matches”。
     写成 `/en/docs/* /en/docs/skill/:splat 200` 会同时改写 `agore.dev` 的路径。
  2. 200 代理**只支持本站相对 URL**，且“只有第一条规则生效”，不能用来做跨域反代。
  3. 真正按 Host 改写只能上 Pages Functions 或边缘 Worker：每次 HTML 请求都要过一次
     函数/Worker，等于把静态站点变成半动态；还要处理缓存键、`_redirects` 与 Functions
     的优先级（Functions 命中后 `_redirects` 不生效）。
  4. 同一份 HTML 在两个 Host 返回 200，只能是重复内容；静态 HTML 无法按 Host 输出不同
     canonical，除非 canonical 指向 `agore.dev`——那旧域名就只是镜像，SEO 上等价于 301
     但更贵。
- 成本：最高（运行时层 + 缓存策略 + 调试），收益只是“地址栏不变”。
- 结论：**不推荐**。

#### 方案 c：每站一个独立 build（一个仓库，三个产物）

- 实现：`SITE=agore|skill|eval` 环境变量选择 `content/` 子树与 `basePath`，
  跑三次 `next build`，产出 `out/agore`、`out/skill`、`out/eval`，三个 Pages 项目，
  三个域名，URL 完全不变。
- 成本：3 次构建、3 次部署、3 份搜索索引、3 套 OG；但代码、组件、依赖、CI 共用。
- 外链/SEO：**零风险**，不需要任何重定向。
- 收益：消除三份重复代码与三套 CI，但没有实现“一个站点”。
- 结论：**最稳的回退路径**。如果“旧 URL 一个字符都不能变”是硬约束，选它；
  否则建议按 a 落地，把 c 当作阶段 1（先合并代码、再合并 URL）。

#### 推荐

**a 为最终形态，c 为回退。** 迁移时按 a 直接做，但保留 c 的开关（内容选择器）作为
一周内的应急回滚手段：如果 301 后出现不可接受的问题，把 `SITE` 切回三份构建即可复原，
不需要 revert 代码。

### 3.3 重定向与旧域名

**新站 `public/_redirects`（必须删掉现有的 `/docs` 两条）**：

```txt
# 根与语言
/                       /en             302

# 旧路径（主站历史）
/tools                  /en/projects    308
/tools/*                /en/projects    308
/platform               /en/projects    308
/projects               /en/projects    308
/about                  /en             308
/en/about               /en             308
/zh/about               /zh             308

# 博客无前缀旧链
/blog                   /en/blog        308
/blog/*                 /en/blog/:splat 308

# 端点迁移
/api/search.json        /api/search     301
```

`/docs` 与 `/docs/*` 两条 **删掉**，否则新文档全部 308 到 `/en/projects`（当前主站就是这么
配置的，这是合并时最容易踩的坑）。

**旧域名（`redirects/skill/_redirects`）**：

```txt
/en/docs                https://agore.dev/en/docs/skill            301
/en/docs/*              https://agore.dev/en/docs/skill/:splat     301
/zh/docs                https://agore.dev/zh/docs/skill            301
/zh/docs/*              https://agore.dev/zh/docs/skill/:splat     301
/en                      https://agore.dev/en/skill                 301
/zh                      https://agore.dev/zh/skill                 301
/en/*                    https://agore.dev/en/skill                 301
/zh/*                    https://agore.dev/zh/skill                 301
/                        https://agore.dev/en/skill                 301
/llms.txt                https://agore.dev/llms.txt                 301
/llms-full.txt           https://agore.dev/llms-full.txt            301
/llms.mdx/*              https://agore.dev/llms.mdx/:splat          301
/og/*                    https://agore.dev/og/:splat                301
/api/search              https://agore.dev/api/search               301
```

**旧域名（`redirects/eval/_redirects`）**：

```txt
/zh/docs                 https://agore.dev/zh/docs/eval              301
/zh/docs/*               https://agore.dev/zh/docs/eval/:splat       301
/en/docs                 https://agore.dev/en/docs/eval              301
/en/docs/*               https://agore.dev/en/docs/eval/:splat       301
/docs                    https://agore.dev/zh/docs/eval              301
/docs/*                  https://agore.dev/zh/docs/eval/:splat       301
/zh/*                    https://agore.dev/zh/eval/:splat            301
/en/*                    https://agore.dev/en/eval/:splat            301
/                        https://agore.dev/en/eval                   301
/llms.txt                https://agore.dev/llms.txt                  301
/llms-full.txt           https://agore.dev/llms-full.txt             301
/api/search.json         https://agore.dev/api/search                301
/og/*                    https://agore.dev/og/:splat                 301
```

注意：

- 具体规则必须排在通配规则前面（`/en/docs/*` 在 `/en/*` 之前），否则深层路径会被
  宽规则先吃掉；Pages 的 `_redirects` 是“首个匹配生效”。
- `/en/docs/<p>.md` 会命中 `/en/docs/*`，目标是 `/en/docs/skill/<p>.md`，依赖
  postbuild 把 `.md` 文件复制到对应目录（§3.5）。
- `redirects/*` 是**无构建**的 Pages 项目：Build command `exit 0`，Output directory
  `redirects/skill`（或 `redirects/eval`），只放 `_redirects` + 一个 `index.html`。
- 替代方案：不用两个 Pages 项目，在 Cloudflare 该 zone 上配 Single Redirects
  （支持通配符与 Host 条件；正则替换视套餐）。两条规则即可覆盖前缀映射。
  保留 Pages 方案的好处是规则跟着仓库版本走、可 review、免费。

### 3.4 内容组织

**一个 collection，两个产品子树，产品/受众两级 root folder。**

```ts
// lib/docs/i18n.ts
import { defineI18n } from 'fumadocs-core/i18n';

export const i18n = defineI18n({
  defaultLanguage: 'en',
  languages: ['en', 'zh'],
  hideLocale: 'never',   // 保持三站现有行为：任何 URL 都显式带语言前缀
  parser: 'dir',         // content/docs/{en,zh}/…
  fallbackLanguage: 'zh',// eval 只有中文；en 缺失时回退到 zh（eval 现在就是这么做）
});
```

**`meta.json` 合并后的形态**（这是 TanStack `config.json` 的等价物）：

```jsonc
// content/docs/en/meta.json           （本仓库新增）
{ "title": "Docs", "pages": ["index", "skill", "eval"] }

// content/docs/en/skill/meta.json     （子仓库新增，同步过来）
{ "title": "agore-skill", "description": "…", "root": "product",
  "pages": ["index", "user", "contributor"] }

// content/docs/en/eval/meta.json      （子仓库已有，补 root/pages）
{ "title": "agore-eval", "description": "…", "root": "product",
  "pages": ["index", "user", "contributor"] }

// content/docs/en/skill/user/meta.json（子仓库已有，保持 root: true）
{ "title": "User docs", "icon": "User", "root": true, "pages": [...] }
```

效果（Fumadocs 原生支持，见 page-conventions “Root Type” 与“嵌套 root folder”）：

- `root: "product"` 的两个产品 → 侧边栏顶部**产品下拉**（agore-skill / agore-eval）
- `root: true` 的 user / contributor → **Layout Tabs**（用户文档 / 贡献者文档），
  与 skill/eval 现在的交互一致
- 侧边栏只显示当前 root 内的条目，产品之间不互相污染
- 上一页/下一页由 `DocsPage` 按 `meta.pages` 顺序生成，不需要自己拍平菜单
- 面包屑由 `DocsLayout` 的树生成；如需 `Docs > agore-skill > CLI`，用
  `DocsLayout` 的 `sidebar.banner` 或页面级 breadcrumb 组件补齐
- 注意：Fumadocs UI 对 `root: true` 渲染 Layout Tabs，对自定义 type 渲染下拉。
  落地时先验证产品/受众两级控件的实际渲染；若两者都变成 tab，就把产品切换改成
  `DocsLayout` 的 `tabs` prop，受众继续用 root folder（效果相同，只是多写 4 行配置）。

**i18n 目录统一**：三站本来都是 `content/{docs,blog}/{en,zh}`，不需要搬迁。
区别只在默认语言与回退：主站 en 默认、skill en 默认、eval zh 默认且 zh 回退。
合并后统一为 **en 默认 + zh 回退**；eval 的 `en` 页继续生成（59 个），内容仍是中文，
与现状一致，URL 不减。

**frontmatter 是否需要统一**：

- 文档：`pageSchema`（`title` 必填，`description`/`icon`/`full` 可选）**已覆盖两站全部字段**
  （skill 只用 title/description，eval 多一个 icon）。**不需要改任何 frontmatter。**
- 博客：继续用 `lib/blog.ts` 里的独立 schema（date/author/tags/readingTime/featured），
  与文档无关。
- 可选增强（不阻塞迁移）：在 `lib/docs/schema.ts` 里 extend `pageSchema`，加
  `updated?: string`、`owner?: string`，用于 sitemap 的 `lastModified` 和页面底部
  “最后更新”。没有就先不写日期，sitemap 用 git 时间。

**链接改写（唯一必须做的内容改动）**：

| 内容 | 现状 | 处理 |
| --- | --- | --- |
| skill 158 个相对 `.mdx` 链接 | `../reference/cli.mdx` | **不改**。`createRelativeLink` 按文件相对解析，移动到 `skill/` 下不受影响 |
| skill 1 个坏链 `references/guide.md` | 指向不存在的文件 | 顺手修掉（或删除） |
| eval 382 个 `/zh/docs/...` 绝对链接 | 指向旧根 | 同步时改写为 `/zh/docs/eval/...`（正则前缀替换，确定性） |
| eval 13 个 `<img src="/docs/...">` | `public/docs/**` | 移到 `public/assets/eval/**`，引用改为 `/assets/eval/...` |
| eval `/demo.gif` 1 处 | `public/demo.gif` | 移到 `public/assets/eval/demo.gif` |
| skill 12 个 `<VhsDemo name="x">` | 组件拼 `/demos/x.gif` | 路径不变（`public/demos` 保留在根），组件不用改 |

改写在 `scripts/docs-sync.mjs` 里做，顺序很重要（先资源前缀，再文档前缀），
并且只对 `eval` 生效，避免误伤 skill 的相对链接：

```js
const evalRewrites = [
  [/\/docs\/diagrams\//g,  '/assets/eval/diagrams/'],
  [/\/docs\/terminal\//g,  '/assets/eval/terminal/'],
  [/\/docs\/tui-/g,        '/assets/eval/tui-'],
  [/"\/demo\.gif/g,        '"/assets/eval/demo.gif'],
  [/\]\(\/zh\/docs(?=[\/)#])/g, '](/zh/docs/eval'],
  [/\]\(\/en\/docs(?=[\/)#])/g, '](/en/docs/eval'],
  [/href="\/zh\/docs(?=[\/"#])/g, 'href="/zh/docs/eval'],
  [/href="\/en\/docs(?=[\/"#])/g, 'href="/en/docs/eval'],
];
```

**生成物与 `.gitignore`（内容方案 B）**。同步出来的是构建输入，不入库：

```gitignore
# scripts/docs-sync.mjs 生成
/content/docs/en/skill/
/content/docs/en/eval/
/content/docs/zh/skill/
/content/docs/zh/eval/
/public/demos/
/public/assets/eval/
```

`content/docs/{en,zh}/index.mdx` 与 `content/docs/{en,zh}/meta.json` 是**手写文件，必须入库**；
同步脚本只清空并重写四个产品目录，不碰这两个路径。这样既满足“内容来自子仓库”，
又保证仓库里始终有一份可 review 的总入口。

**`meta.json` 与侧边栏如何合并**：不需要“合并”两份侧边栏。每个产品把自己的
`meta.json` 树整体带过来；本仓库只新增两个顶层文件（`content/docs/{en,zh}/meta.json`
与 `index.mdx`），以及每个产品根目录一个 `root: "product"` 的 `meta.json`。
这三类文件是**本仓库拥有**的，同步脚本只覆盖 `skill/`、`eval/` 子树，不碰它们。

### 3.5 代码组织

**产品注册表**（TanStack `libraries.ts` 的等价物，从现有 `lib/projects.ts` 扩展）：

```ts
// lib/docs/products.ts
import type { LucideIcon } from 'lucide-react';
import { Package, FlaskConical } from 'lucide-react';

export type Product = {
  id: 'skill' | 'eval';
  name: string;                    // agore-skill
  label: Record<'en' | 'zh', string>;
  repo: string;                    // agore-dev/agore-skill
  contentDir: string;              // vendor/agore-skill/docs/content/docs
  publicDir: string;               // vendor/agore-skill/docs/public
  docsPath: string;                // /docs/skill
  landingPath: string;             // /skill
  llmsPath: string;                // /docs/skill/llms.txt
  accent: 'mint' | 'periwinkle';
  icon: LucideIcon;
  hasAssets: boolean;              // eval 的 /assets/eval 改写
};

export const products: Product[] = [/* skill, eval */];
export const productOf = (slug: string[]) =>
  products.find((p) => p.id === slug[0]);
```

它同时驱动：导航与 footer、文档产品下拉、`/projects` 列表、sitemap、llms 分组、
OG 图前缀、重定向表、同步脚本的路径。**一处新增产品，全站生效。**

**文档加载器**（一份）：

```ts
// lib/docs/source.ts
import { llms, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { i18n } from './i18n';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    postprocess: { includeProcessedMarkdown: true }, // 供 .md / llms 使用
  },
  meta: { schema: metaSchema },
});

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
  i18n,
  plugins: [lucideIconsPlugin()], // eval 的 icon: Terminal 等继续生效
});

export const docsLlms = llms(source, {
  renderPage: async (page) =>
    `# ${page.data.title} (${page.url})\n\n${await page.data.getText('processed')}`,
});

export const llmsOf = (id: string) =>
  llms(source, {
    filter: (page) => page.slugs[0] === id,
    renderPage: async (page) =>
      `# ${page.data.title} (${page.url})\n\n${await page.data.getText('processed')}`,
  });
```

**文档路由**（一份）：

```tsx
// app/[lang]/(docs)/docs/[[...slug]]/page.tsx
export default async function Page({ params }: PageProps<'/[lang]/docs/[[...slug]]'>) {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const product = productOf(page.slugs);
  const MDX = page.data.body;
  // page.path 形如 `en/skill/user/reference/cli.mdx`（含 locale 与产品段）；
  // 子仓库里的真实路径是 `docs/content/docs/en/user/reference/cli.mdx`。
  const repoPath = page.path
    .split('/')
    .filter((segment) => segment !== product?.id)
    .join('/');

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      {product && (
        <div className="flex items-center gap-2 border-b pb-6">
          <MarkdownCopyButton markdownUrl={`${page.url}.md`} />
          <ViewOptionsPopover
            markdownUrl={`${page.url}.md`}
            githubUrl={`https://github.com/${product.repo}/blob/main/docs/content/docs/${encodeURI(repoPath)}`}
          />
        </div>
      )}
      <DocsBody>
        <MDX
          components={docsMdxComponents(page, {
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export const generateStaticParams = () => source.generateParams();
```

**MDX 组件冲突**（这是合并里唯一需要真正动脑的代码问题）：

| 名字 | skill | eval | 处理 |
| --- | --- | --- | --- |
| `Terminal` | 外壳 + `TerminalLine`（复制按钮、tone） | 单个 `<pre>` 包文本 | **同名不同语义**：保留两套，`components/docs/terminal-block.tsx` 承载 eval 版，产品感知映射把 eval 的 `Terminal` 指过去 |
| `Mermaid` | 290 行，主题感知 + `useId` + 错误兜底 | 151 行，简单实现 | 统一用 skill 版（接受 `chart` prop，eval 的 10 处 `` ```mermaid `` 由 remark 插件转成同一 prop） |
| `FileTree` vs `File/Files/Folder` | skill 一套 | eval 一套 fumadocs 原生 | 两套并存，全局注册即可（名字不冲突） |
| `Card/Cards/Callout/Tabs/Steps/TypeTable` | fumadocs 默认 | fumadocs 默认 | 直接用默认，无冲突 |
| `VhsDemo` / `CommandTabs` / `ApiKeySetup` / `TuiKeymap` | 各自独有 | 各自独有 | 全部全局注册 |

**产品感知组件映射**（TanStack per-library 定制的等价物）：

```tsx
// lib/docs/components.tsx
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { productOf } from './products';
import { Terminal, TerminalLine, FileTree, /* … */ } from '@/components/docs/…';
import { TerminalBlock } from '@/components/docs/terminal-block';

const shared: MDXComponents = {
  Mermaid, FileTree, 'FileTree.File': FileTreeFile, 'FileTree.Folder': FileTreeFolder,
  Terminal, TerminalLine, CommandTabs, VhsDemo, ApiKeySetup, TuiKeymap,
  // fumadocs 原生
  File, Files, Folder, ImageZoom, Step, Steps, Tab, Tabs, TypeTable,
};

// 只有语义冲突的组件需要按产品覆盖
const overrides: Record<string, MDXComponents> = {
  skill: {},
  eval: { Terminal: TerminalBlock },
};

export function docsMdxComponents(
  page: { slugs: string[] },
  extra?: MDXComponents,
): MDXComponents {
  const product = productOf(page.slugs);
  return {
    ...defaultMdxComponents,
    ...shared,
    ...(product ? overrides[product.id] : {}),
    ...extra,
  };
}
```

这样 eval 内容**一个字都不用改**，也不需要在 16 处 `<Terminal>` 上做重命名。

**主题**：三站的 `brand/tokens.css`、`brand/typography.css`、6 个 magicui 组件已经逐字节一致。
合并只需在 `app/global.css` 顶部加：

```css
@import 'fumadocs-ui/css/neutral.css';
@import 'fumadocs-ui/css/preset.css';
```

主站已经定义了 fumadocs 需要的 `--background/--foreground/--muted/--border/--sidebar*`
变量，改完即可让 DocsLayout 与营销页同色系；不需要重做设计。

**Provider**：`app/providers.tsx` 里的 `next-themes ThemeProvider` 换成
`fumadocs-ui/provider/next` 的 `RootProvider`，同时挂 `i18n` 与
`search={{ options: { type: 'static' } }}`；`ThemeToggle` 继续用 `next-themes`，兼容。

**搜索**：

- 路由 `app/api/search/route.ts`：`createFromSource(source).staticGET`（skill 现有写法）
- 体积实测：skill 4.76MB/920KB gzip + eval 5.20MB/876KB gzip → 合并约 **10MB raw /
  ~1.8MB gzip**，首次打开搜索时下载
- 可接受就先做单索引；要做优化，按产品拆成
  `/api/search/skill.json`、`/api/search/eval.json`，在文档布局里按 `product` 传
  `search.options.from`；或学 TanStack 上 Orama Cloud/Algolia
- 索引必须包含 `postprocess.includeProcessedMarkdown`，否则 `.md`/llms 拿不到正文

**OG**：一个路由 `app/og/docs/[lang]/[...slug]/route.tsx`，`generateStaticParams` 来自
`source.getPages()`，共 **248 张**（与现在两站合计相同，不会翻倍）。构建时间会增加，
若超过 Pages 的 20 分钟上限，先给文档关掉逐页 OG（保留站点级 `/og.png`）。

**llms**：

- `/llms.txt`：本仓库手写索引（产品分组 + 文档入口 + 博客），学 TanStack“根级只做索引”
- `/llms-full.txt`：全站（约 1.0MB，与现在两份之和相当）
- `/docs/skill/llms.txt`、`/docs/eval/llms.txt`：`llmsOf(id).index()`，每产品一份
- `/docs/skill/llms-full.txt`、`/docs/eval/llms-full.txt`：`llmsOf(id).full()`
- 逐页 `.md`：沿用 skill 的 `llms.mdx/[...path]` + postbuild 复制，覆盖 `/en/docs/skill/x.md`
  这类地址；eval 旧的 `/llms.mdx/docs/zh/.../content.md` 由重定向指向新 `.md`

**sitemap / robots**：`app/sitemap.ts` 用 `source.getPages()` 生成全部文档页，补
`alternates.languages`（en/zh/x-default）；`robots.ts` 指向 `https://agore.dev/sitemap.xml`。
当前两个文档站都没有 sitemap/robots，这是合并的净收益。

**构建后处理**（`scripts/postbuild.mjs` 扩展现有 3 行）：

1. 复制 `public/404.html` → `out/404.html`（已有）
2. 复制 `out/llms.mdx/{en,zh}/**` → `out/{en,zh}/**`（skill 现有逻辑，覆盖全部产品）
3. 把 `lib/docs/redirects.ts` 的条目合并进 `out/_redirects`（若需要页级重定向）
4. 生成 `out/llms.txt` 之外的静态副本（可选）

### 3.6 搜索索引预算

| 方案 | 体积 | 首次搜索延迟 | 实现成本 |
| --- | --- | --- | --- |
| 单索引（推荐起步） | ~10MB raw / ~1.8MB gzip | 1–3s（4G） | 最低，沿用 skill 写法 |
| 按产品拆 2 份 | ~5MB / ~0.9MB 各 | 0.5–1.5s | 中，文档布局按产品传 `from` |
| Orama Cloud / Algolia | 0 | 即时 | 高（外部服务、密钥、索引同步） |

建议：先单索引上线，用 RUM 或简单计时验证；超过 2s 再拆。索引是构建产物，
不影响静态导出。

### 3.7 部署与域名

**一个 Pages 项目**：

| 设置 | 值 |
| --- | --- |
| Project | `agore-dev`（沿用主站项目） |
| Build command | `pnpm docs:sync && pnpm build`（或交给 GitHub Actions） |
| Output | `out` |
| Root | 空 |
| Node | 24（skill 要求 ≥24；主站 README 现为 22，需统一） |
| Env | `NEXT_PUBLIC_SITE_URL=https://agore.dev` |
| Domains | `agore.dev`、`www.agore.dev`（`skill.agore.dev` / `eval.agore.dev` 指到重定向项目） |

**GitHub Actions 里 submodule + LFS 的正确写法**（实测，2026-12-07）：

`actions/checkout` 的 `submodules: recursive` 与 `lfs: true` **不是**两个独立生效的开关：

- `submodules: recursive` 只负责 `git submodule update --init --recursive`；
- `lfs: true` 只对**主仓库**执行 `git lfs install --local` 与 `git lfs fetch`，
  不会进入子模块（[checkout 源码](https://github.com/actions/checkout/blob/main/src/git-source-provider.ts)
  的 submodule 分支没有 lfs 步骤；其 #1392 也说明 `lfs: true` 只保证 fetch + smudge，且仍在修）；
- 在空全局 git 配置下复现：submodule 里的 `help.gif` 是 **131 B 指针**，单独
  `git submodule foreach 'git lfs pull'` 会提示
  `Skipping object checkout, Git LFS is not installed for this repository.`；
- 正确命令执行后，同一个文件变成 **193,955 B 的真 GIF**。

因此 workflow 必须显式加一步：

```yaml
      - uses: actions/checkout@v4
        with:
          submodules: recursive
          lfs: true
      - name: Submodule LFS
        run: git submodule foreach --recursive 'git lfs install --local && git lfs pull'
```

**为什么仍建议 Actions 而不是 Pages Git 集成**（不是“Pages 不支持”）：

- 官方 Troubleshooting 文档确实把 **LFS 与 `.gitmodules`** 列为 clone 阶段的常见问题，
  说明 Pages 的 clone 会处理二者；我们线上三站的 LFS 媒体也确实是真文件
  （`agore.dev/og.png` 81,988 B、`skill.agore.dev/demos/help.gif` 193,955 B），
  说明主仓库 LFS 是通的。
- 但 Pages 没有“构建前钩子”，上面的 `git lfs install --local && pull` 只能塞进
  Build command；私有子模块还必须在 Cloudflare 的 GitHub App 里单独授权；子模块内
  LFS 的行为也没有官方保证。
- Actions 可以把 `docs:sync --check`、断链、sitemap 校验放在部署之前，失败即不发布；
  Pages 只能构建完直接上线。**所以部署走 Actions，Pages 只作为托管目标。**

如果坚持用 Pages Git 集成，Build command 至少要写成：

```bash
git submodule update --init --recursive \
  && git submodule foreach --recursive 'git lfs install --local && git lfs pull' \
  && pnpm install --frozen-lockfile && pnpm build
```

完整 workflow：

```yaml
# .github/workflows/deploy.yml
name: deploy
on:
  push: { branches: [main] }
  workflow_dispatch:
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: recursive
          lfs: true
      - name: Submodule LFS
        run: git submodule foreach --recursive 'git lfs install --local && git lfs pull'
      - uses: pnpm/action-setup@v4
        with: { version: 10 }
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm docs:sync --check   # 确认 content/docs 与子模块一致
      - run: pnpm build
      - run: node scripts/check-links.mjs
      - run: node scripts/check-sitemap.mjs --dir out
      - run: npx wrangler pages deploy out --project-name agore-dev --branch main
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

**内容更新的触发**：产品仓库合并文档 PR 后，需要把 `vendor/*` 的指针往前推。两种做法：

1. `repository_dispatch`：产品仓库的 CI 在合并后调用 agore.dev 的
   `workflow_dispatch`（需要 PAT），agore.dev 跑 `git submodule update --remote` 并开 PR
2. 每晚定时任务 `schedule: cron` 自动 bump 子模块并部署

**旧域名**：`redirects/skill`、`redirects/eval` 两个 Pages 项目，
Build command `exit 0`，Output `redirects/skill`（或 `eval`），域名分别是
`skill.agore.dev`、`eval.agore.dev`。它们不构建、不含站点代码，只是 8–14 条 301 规则。

### 3.8 迁移步骤（分阶段、可独立验证）

#### 阶段 0：基线快照（不改代码，半天）

1. 三站各跑一次生产构建：

   ```bash
   cd agore.dev && pnpm build
   cd ../agore-skill/docs && pnpm build
   cd ../agore-eval/docs && pnpm build
   ```

2. 落盘 URL 清单（新脚本 `scripts/snapshot-urls.mjs`，先放临时目录）：

   ```bash
   for s in agore.dev agore-skill/docs agore-eval/docs; do
     find "$s/out" -name '*.html' \
       | sed "s|$s/out||; s|/index.html$|/|; s|\.html$||" \
       | sort -u > ".migration/$(basename $(dirname $s))-urls.txt"
   done
   ```

3. 记录数量基线（§2.6 的数字）与 sitemap/llms/OG 清单。

**验收**：三份 URL 清单合计 263 条；`out/` 体积 12M/69M/77M 对得上。

#### 阶段 1：骨架与依赖（不改内容，1–2 天）

1. 依赖对齐（`agore.dev/package.json`）：
   `fumadocs-core@16.19.10`、`fumadocs-mdx@15.6.5`、
   `fumadocs-ui@npm:@fumadocs/base-ui@16.19.10`、`@base-ui/react`、`mermaid@12`、
   `remark-mdx-files` 相关、`@radix-ui/react-icons`；统一 pnpm 与 Node 24。
2. 新增 `lib/docs/{i18n.ts,source.ts,products.ts,components.tsx}`。
3. 新增 `app/[lang]/(docs)/docs/{layout.tsx,[[...slug]]/page.tsx}`，先用一个
   `content/docs/{en,zh}/index.mdx` 占位。
4. `app/providers.tsx` 换 `RootProvider`；`app/global.css` 引入 fumadocs CSS。

**验收**：`pnpm dev` 打开 `/en/docs` 正常渲染；`pnpm typecheck` 通过；
现有 `/en`、`/en/blog` 外观不变。

#### 阶段 2：内容接入（1–2 天）

1. 加子模块：

   ```bash
   cd agore.dev
   git submodule add https://github.com/agore-dev/agore-skill vendor/agore-skill
   git submodule add https://github.com/agore-dev/agore-eval  vendor/agore-eval
   ```

2. 写 `scripts/docs-sync.mjs`（§3.4 的改写规则），接到
   `postinstall`/`predev`/`prebuild`/`pretypecheck`。
3. 在子仓库补两项内容变更（随文档 PR 一起提交）：
   - `agore-skill/docs/content/docs/{en,zh}/meta.json`：`{ title, root: "product", pages: [...] }`
   - `agore-eval/docs/content/docs/{en,zh}/meta.json`：同上（已有文件，加 `root` 与 `pages`）
4. 本仓库新增 `content/docs/{en,zh}/{index.mdx,meta.json}`。

**验收**：

```bash
pnpm docs:sync
find content/docs -name '*.mdx' | wc -l      # 130 + 60 + 2 = 192
find content/docs -name 'meta.json' | wc -l  # 21 + 17 + 2 + 2 = 42
grep -rn 'skill.agore.dev' content/docs | wc -l   # 0
grep -rhoE '\]\(/(zh|en)/docs/[^)]+' content/docs/eval \
  | grep -v '/docs/eval/' | wc -l                # 0（所有站内链接都带 eval 前缀）
```

#### 阶段 3：路由、侧边栏、落地页（2–3 天）

1. 文档页接入 `source`、`DocsPage`、`ViewOptionsPopover`、`createRelativeLink`。
2. `DocsLayout` 用 `source.getPageTree(lang)`；确认产品下拉 + 受众 tabs 出现。
3. 迁移两个落地页：`app/[lang]/(site)/skill/page.tsx`、`eval/page.tsx`，
   把 `(home)/page.tsx` 里的 `Copy` 字典与 Magic UI 组件搬过来；生态菜单改成站内链接。
4. 更新 `lib/projects.ts` 与 `lib/i18n/{en,zh}.ts`：外链 → `/en/skill`、`/en/eval`；
   文案里的域名改成站内描述。

**验收**：

```bash
pnpm build
find out/en/docs -name '*.html' | wc -l   # 125（含 /en/docs 入口）
find out/zh/docs -name '*.html' | wc -l   # 125
curl -s localhost:3000/en/docs/skill/user/reference/cli | grep -c 'Edit on GitHub'
```

#### 阶段 4：功能对齐（2–3 天）

1. `/api/search`、`/og/docs/**`、`/llms.txt`、`/llms-full.txt`、`/llms.mdx/**`。
2. `sitemap.ts`、`robots.ts` 覆盖文档页与 hreflang。
3. `.md` 逐页复制（postbuild）。
4. `_redirects` 改造（删 `/docs` 两条）。

**验收**：

```bash
find out/og -name '*.png' | wc -l            # 248
curl -s localhost:3000/llms.txt | head
curl -s localhost:3000/zh/docs/eval/user/reference/cli.md | head -3
grep -c '<url>' out/sitemap.xml              # ≥ 263
grep -n '/docs ' out/_redirects              # 空
```

#### 阶段 5：链接与资源迁移（1–2 天）

1. 跑 `scripts/check-links.mjs`，修掉所有 404（含 skill 的 `references/guide.md`）。
2. 修 eval 资源路径改写遗漏（`/docs/terminal`、`/docs/diagrams`、`/docs/tui-*`）。
3. 抽查 10 个高频页面（两个产品的 index、tutorials、reference/cli、glossary）。

**验收**：断链 0；`grep -rn 'src="/docs/' content/docs` 为 0。

#### 阶段 6：部署与域名切换（1 天 + 观察 2 周）

1. 建 `redirects/{skill,eval}` 两个 Pages 项目并绑定域名。
2. 合并后的 `agore-dev` 项目部署到 `agore.dev`（先 preview 域名验证）。
3. 切换 DNS：
   - `agore.dev` → 新构建
   - `skill.agore.dev`、`eval.agore.dev` → 重定向项目
4. 观察 Search Console：301 抓取、canonical、hreflang；连续 14 天无异常后归档旧项目。

**验收**：§3.10 的 URL 对比全部通过；三域名 `curl -I` 行为符合预期。

#### 阶段 7：子仓库瘦身（1 天）

1. 删除 `agore-skill/docs/{app,components,lib,scripts,public,package.json,pnpm-lock.yaml,next.config.mjs,…}`，
   只留 `content/`、`README.md`、`brand/`、`vhs/`（若还要生成演示）。
2. 同样处理 `agore-eval/docs`；保留 `content/` 与生成图脚本。
3. 删除两仓库 CI 里的 docs job，换成“内容变更 → 通知 agore.dev 同步”。
4. agore.dev 的 submodule 指针指向删除后的 commit。

**验收**：两个子仓库不再能独立 `pnpm build`（这是预期），但 agore.dev `pnpm build` 仍通过；
子仓库 README 指向 `https://agore.dev/docs/skill` / `/docs/eval`。

### 3.9 风险与坑

| # | 风险 | 具体表现 | 对策 |
| --- | --- | --- | --- |
| 1 | 主站 `_redirects` 吞掉新文档 | `/docs/* /en/projects 308` 会让所有文档 308 | 阶段 4 第一条就删；CI 加断言 `grep -n '^/docs ' out/_redirects` 为空 |
| 2 | 图片路径 | eval 13 处 `/docs/...` 与文档路由同名空间；skill 的 `/demos` 在根 | eval 移到 `/assets/eval`；`public/demos` 保留根并约定只给 skill 用 |
| 3 | MDX 组件同名不同义 | `Terminal` 两套语义、`Mermaid` 两套实现 | 产品感知组件映射（§3.5）；`Mermaid` 统一用 skill 版 |
| 4 | 绝对链接 | eval 382 处 `/zh/docs/...` 指向旧根 | 同步脚本前缀改写 + `check-links` 兜底 |
| 5 | 相对链接 | skill 158 处 `.mdx` 相对链接 | 不改动，靠 `createRelativeLink`；移动目录不影响相对解析 |
| 6 | i18n 回退 | eval 只有 zh，en 必须继续生成 | `fallbackLanguage: 'zh'`，与 eval 现状一致；`generateParams` 会包含回退页 |
| 7 | Fumadocs 重复 URL | 同一 URL 在树里出现两次会报错 | 两个产品的 `index.mdx` 分别落到 `/docs/skill`、`/docs/eval`，不冲突；新增总入口用 `content/docs/{en,zh}/index.mdx` |
| 8 | 静态搜索索引过大 | 合并后 ~10MB / ~1.8MB gzip | 先单索引，超 2s 按产品拆分 |
| 9 | OG 构建时间 | 248 张 satori 渲染 | 监控构建时长；超限则关逐页 OG |
| 10 | Git LFS | 三个仓库都用 LFS（主站 5、skill 8、eval 8）；`actions/checkout` 的 `lfs: true` 不会进入子模块（实测仍是 131 B 指针） | 统一策略；workflow 必加 `git submodule foreach --recursive 'git lfs install --local && git lfs pull'`；保留 `check-static-assets.mjs` 作为守门 |
| 11 | 子模块 | Pages Git 集成不稳、本地忘记 `--init` | 用 Actions 部署；`docs:sync --check` 在 CI 失败 |
| 12 | 双 ThemeProvider | 主站 `Providers` + fumadocs `RootProvider` 嵌套 | 只保留 `RootProvider` |
| 13 | 两套 UI 基元 | 主站 radix（dropdown/sheet/dialog），文档 base-ui | 允许共存；不要试图统一，成本大于收益 |
| 14 | 旧域名 canonical | 旧域名若返回 200，会与 agore.dev 重复 | 旧域名只做 301，不挂新构建 |
| 15 | 端点变更 | `/api/search.json`、`/llms.mdx/docs/**`、`/og/docs/<lang>/…` 路径变了 | 旧域名与 `public/_redirects` 各加一条 |
| 16 | 构建时间与内存 | 263 页 + 248 OG + 10MB 索引 | Actions 用 4 核以上；必要时拆 OG 到独立 job |
| 17 | Node/包管理器不一致 | 主站 Node 22 + pnpm，eval npm + Node 26 | 统一 Node 24 + pnpm；删掉 eval 的 `package-lock.json` |
| 18 | 文案里的域名 | 主站/两站落地页都写死 `skill.agore.dev` | 改成站内链接或用 `products.ts` 生成；grep 兜底 |

### 3.10 验收标准

**A. 页面数不减少**

```bash
# 合并后
find out -name '*.html' | wc -l          # 期望 265（263 页 URL + 404/_not-found）
find out/en/docs -name '*.html' | wc -l  # 125
find out/zh/docs -name '*.html' | wc -l  # 125
```

**B. URL 不丢（逐条 301 → 200）**

`scripts/check-urls.mjs` 读取阶段 0 的三份清单，按 §3.2 的映射生成新 URL，
对旧域名发 `HEAD`，断言 `301` 且 `Location` 正确；对新 URL 断言 `200`。

```bash
node scripts/check-urls.mjs \
  --baseline .migration/skill-urls.txt --host skill.agore.dev --map 'skill'
node scripts/check-urls.mjs \
  --baseline .migration/eval-urls.txt  --host eval.agore.dev  --map 'eval'
```

**C. 构建通过**

```bash
pnpm install --frozen-lockfile && pnpm docs:sync --check && pnpm build && pnpm typecheck
```

**D. 断链为 0**

```bash
node scripts/check-links.mjs            # 解析 out/**/*.html 的 href/src，校验本地目标存在
```

**E. sitemap 合规（学 TanStack `check-sitemap.ts`）**

```bash
node scripts/check-sitemap.mjs --dir out
# 每个 <loc>：200、恰好一个 canonical、canonical 与 loc 一致、无 noindex
```

**F. 机器可读端点**

```bash
for u in /llms.txt /llms-full.txt /docs/skill/llms.txt /docs/eval/llms.txt \
         /en/docs/skill/user/reference/cli.md /zh/docs/eval/user/reference/cli.md \
         /api/search; do
  curl -fsS -o /dev/null -w '%{http_code} %{size_download} '"$u"'\n' "http://localhost:3000$u"
done
```

**G. OG 与索引**

```bash
find out/og -name '*.png' | wc -l                       # 248
node -e "const j=JSON.parse(require('fs').readFileSync('out/api/search','utf8')); console.log(j.internalDocumentIDStore.internalIdToId.length)"  # ≥ 496（页 + 标题）
```

**H. SEO 抽查**

- 每个文档页：`<link rel="canonical" href="https://agore.dev/{lang}/docs/{product}/…">`
- `hreflang`：`en`、`zh`、`x-default`
- `out/sitemap.xml` 的 host 全是 `https://agore.dev`
- `grep -rl 'canonical.*skill.agore.dev' out | wc -l` 为 0

---

## 4. 需要拍板的决策

1. **内容归属（决定阶段 2 的实现）** —— 四选一：

   - **B（本文推荐）**：子仓库保留 `content/`，agore.dev 用 submodule + 构建期同步。
     文档与代码同仓评审；commit sha 由 gitlink 钉死，构建可复现；代价是 submodule、
     子模块内 LFS 需要额外一步、部署必须走 Actions。
   - **D（最像 TanStack，但不进 submodule）**：子仓库保留 `content/`，agore.dev 在
     `docs:sync` 里用 GitHub raw/API 把内容拉进 `.cache/docs/` 再物化到 `content/docs`。
     自由度高、没有 `.gitmodules`，但**必须自己处理 LFS**（见 §3.0 实测：raw/tarball 只给指针），
     且需要 CI token、GitHub 限流/故障会成为构建的单点。具体做法见下方 D 的展开。
   - **A**：内容整体迁入 agore.dev，子仓库删掉 `content/`。
     最简单，“一个仓库”最彻底；代价是文档 PR 与产品代码 PR 分离。
   - **C**：子仓库保留内容，CI 机器人把内容提交进 agore.dev（内容入库、单仓构建）。
     构建最简单；代价是重复副本与同步噪音。

   **D 的展开**（若选它）：

   - 拉取：`scripts/docs-fetch.mjs` 读 `docs-sources.json`（`{ repo, ref }`，ref 是 40 位
     commit sha），用 tree API `/repos/{repo}/git/trees/{sha}?recursive=1` 拿文件清单，
     文本走 `raw.githubusercontent.com/{repo}/{sha}/{path}` + `Authorization: Bearer $GH_TOKEN`，
     LFS 资源走 Contents API 的 `download_url`（实测可拿真内容）或先 `git clone --depth 1`
     再 `git lfs pull`。
   - 钉版本：`docs-sources.json` 里的 sha 由 CI 定时或 `repository_dispatch` 更新；
     构建永远用 sha，不用分支，保证可复现（与 submodule 的 gitlink 等价）。
   - 增量：`.cache/docs/{repo}/{sha}/` 作为缓存目录，命中即跳过；CI 用
     `actions/cache` 以 sha 为 key。
   - 本地开发：优先读环境变量 `AGORE_SKILL_DIR` / `AGORE_EVAL_DIR`（指向本地 clone），
     没有则回退到带 token 的网络拉取（`gh auth token`）。
   - 与 B 的取舍：D 少一个 `.gitmodules`，多一个自研下载器 + token + 限流；
     B 少写代码，但必须记住子模块里的 `git lfs install --local && git lfs pull`。

   > 如果选 A，§3.1 的 `vendor/` 与 `scripts/docs-sync.mjs` 都可以删掉，
   > `content/docs/{en,zh}/{skill,eval}` 直接入库，阶段 2 缩短到半天。

   **更新后的推荐：B。** 一句话理由：三个仓库都有 LFS 媒体，raw/tarball 只返回指针
   （§3.0 实测），B 让 `git lfs` 原生处理、用 gitlink 免费获得可复现的 commit 钉死；
   D 等于用自研脚本 + token + 限流把同一件事重做一遍，只有在“坚决不要 submodule”时才值得。

2. **URL 方案**：确认采用 **a（`/docs/{product}` + 旧域名 301）**，还是先用 **c** 过渡。
   若旧深链是硬约束（例如已印在论文/发布物上），选 c。

3. **产品落地页的去留**：两个 `(home)/page.tsx` 合计 1011 行，是否原样搬进
   `/{lang}/skill`、`/{lang}/eval`，还是简化为一张介绍页 + 直接进文档？
   搬原样工作量 +2 天，但保留现有转化路径。

4. **搜索**：单索引（~1.8MB gzip）起步，还是直接按产品拆两份，或上 Orama/Algolia？

5. **Git LFS 策略**：主站全量 LFS、skill 不走 LFS、eval 部分 LFS。合并后必须统一，
   否则 CI 与 Pages 必有一边拿到指针文件。建议：媒体全部走 LFS + Actions `lfs: true`，
   并在构建里保留 `check-static-assets.mjs` 作为守门。

---

## 附录 A：关键命令清单

```bash
# 本地首次
git submodule update --init --recursive
pnpm install                      # postinstall 会跑 docs:sync + fumadocs-mdx
pnpm dev

# 内容更新
git -C vendor/agore-skill pull
git -C vendor/agore-eval pull
pnpm docs:sync && pnpm dev

# 完整校验
pnpm docs:sync --check
pnpm typecheck
pnpm build
node scripts/check-links.mjs
node scripts/check-sitemap.mjs --dir out

# 部署（Actions 之外的手动路径）
npx wrangler pages deploy out --project-name agore-dev --branch main

# 旧域名项目
npx wrangler pages deploy redirects/skill --project-name agore-skill-redirect --branch main
npx wrangler pages deploy redirects/eval  --project-name agore-eval-redirect  --branch main
```

## 附录 B：与 TanStack 的取舍一句话总结

TanStack 用“内容留在库仓库 + 运行时拉取 + 一个 Workers 站点”换来了 15 个库的零复制；
我们的静态导出没有运行时，于是把“运行时拉取”换成“构建期同步”，把“Algolia”换成
“静态索引”，把“Workers + R2”换成“一个 Pages 项目”。其余（每产品配置、根级 llms 索引、
从内容生成 sitemap、redirect_from、sitemap 全量校验）都可以直接照搬思路。
