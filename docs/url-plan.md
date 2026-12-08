# Agore URL 迁移执行方案

> 状态：执行级规划。**本文只新增 `docs/url-plan.md`，不改 `apps/`、`packages/`、Cloudflare、DNS，不 push。**
>
> 时间：2026-12-08。基线：`a25d402` + `docs/domain-strategy.md`（提交 `41a4b6a`）。
>
> URL 形态已经拍板，本文不再论证“子域名 vs 子路径”。论证与证据见 `docs/domain-strategy.md` §1–§4；本文只回答“具体怎么做、怎么验、怎么回滚”。

---

## 0. 结论与口径

### 0.1 已确定、不再讨论

- 一个 origin：`https://agore.dev`。
- 产品落地页：`/{lang}/{product}`，`product ∈ {skill, eval}`。
- 文档：`/{lang}/{product}/docs/…`。
- **不用** `/{lang}/docs/{product}`，**不用** `/{lang}/{product}/latest`。
- 旧域名 `skill.agore.dev`、`eval.agore.dev` 只做 301，不再承载内容。
- llms 分层：
  - `/llms.txt`：纯索引，1–2 KB，只列 4 个入口（skill/eval × en/zh）。
  - `/{lang}/{product}/llms.txt`：该产品该语言的页面清单，只含该语言，目标 ~10 KB。
  - `/{lang}/{product}/docs/**.md`：每页 Markdown。
  - **不生成** `/{lang}/{product}/llms-full.txt`。
  - 构建期断言体积、语言纯度、无 full。

### 0.2 本文的技术结论

**选方案 A：一个 Next app（`apps/www` 作为唯一 deployable，可改名为 `apps/site`）。**

- 一个 `_next`、一个 `out/`、一个 404、一个 sitemap/llms/robots/search。
- `apps/skill`、`apps/eval` 先保留为内容/组件来源，迁移完成后删除或降级为内容包。
- 不采用“三个 app + `basePath`”的字面方案：spike 证明 `basePath: '/skill'` 得到的是 `/skill/en`，不是已拍板的 `/en/skill`（§2.3）。
- 如果坚持保留三个 app，B 仍可做，但必须改成“路由重排 + `assetPrefix` + 合并脚本”，并接受单一 404、公共资源冲突策略和重复 `_next`；不推荐作为最终形态（§2.4–§2.7）。

### 0.3 URL 计数口径（重要）

旧基线 **263 个 URL**：

| 来源 | 数量 | 明细 |
| --- | ---: | --- |
| `agore.dev` | 9 | `/`（302）+ `/{lang}` ×2 + `/{lang}/projects` ×2 + `/{lang}/blog` ×2 + 博客详情 ×2 |
| `skill.agore.dev` | 133 | `/{lang}` 落地 ×2 + `/` 语言选择器 ×1 + 文档 ×130 |
| `eval.agore.dev` | 121 | `/{lang}` 落地 ×2 + `/` 根跳转 ×1 + 文档 ×118 |
| **合计** | **263** | |

新形态：

| 来源 | 数量 | 明细 |
| --- | ---: | --- |
| `agore.dev` 主站 | 9 | `/`（302）+ 8 个规范页面 |
| `/{lang}/skill` + 文档 | 132 | 落地 ×2 + 文档 ×130 |
| `/{lang}/eval` + 文档 | 120 | 落地 ×2 + 文档 ×118 |
| `/{lang}/docs` 文档选择页 | 2 | en/zh（建议新增） |
| **合计** | **263** | 与旧基线持平 |

其中：

- **262 个规范页面应返回 200**（sitemap 收录 262 条）。
- **`/` 保持 302 → `/en`**，不进 sitemap；所以“263 个 URL 全部 200”应表述为 **“262 个规范页面 200 + `/` 302”**。
- 旧的两个根（`skill.agore.dev/`、`eval.agore.dev/`）不再有对应页面，301 到默认产品落地页；它们空出的两个页面名额由新增的 `/{lang}/docs` 选择页接上，所以总数仍是 263。
- 如果不建 `/{lang}/docs`，新 URL 总数是 261（260 个 200 + `/` 302），sitemap 260；不建议省这两个页面。

---

## 1. URL 总表

### 1.1 `agore.dev` 主站（www）

| 现 URL | 新 URL | 状态 | 归属 | 备注 |
| --- | --- | --- | --- | --- |
| `/` | `/` | 302 → `/en` | www | 保留现有行为；不进 sitemap |
| `/en`、`/zh` | `/{lang}` | 200 | www | 不变 |
| `/en/projects`、`/zh/projects` | `/{lang}/projects` | 200 | www | 不变 |
| `/en/blog`、`/zh/blog` | `/{lang}/blog` | 200 | www | 不变 |
| `/en/blog/introducing-agore`、zh 同名 | `/{lang}/blog/{slug}` | 200 | www | 不变 |
| `/en/blog/rss.xml`、`/zh/blog/rss.xml` | `/{lang}/blog/rss.xml` | 200 | www | 非页面；不进 sitemap |
| `/manifest.webmanifest` | 同左 | 200 | www | Next `app/manifest.ts` 默认路径 |
| `/robots.txt` | 同左 | 200 | www | 改成单一 `Sitemap:` 行 |
| `/sitemap.xml` | 同左 | 200 | www | 内容变为 262 条 |
| `/404.html` | 同左 | 404 页面 | www | 合并后唯一的 404 |
| `/en/docs`、`/zh/docs`（当前 404） | `/{lang}/docs` | **新增 200** | www | 文档选择页（Skill / Eval） |
| `/docs` | `/docs` | 308 → `/en/docs` | www | **语义改变**：原来 308 → `/en/projects`；现在指向文档选择页 |
| `/docs/*` | — | **不建页面规则** | www | 会误伤 eval 的 `/docs/terminal/*.gif`、`/docs/diagrams/*.svg`；这些路径继续作为静态资源 200，其他 `/docs/*` 404 |
| `/tools`、`/tools/*` | `/en/projects` | 308 | www | 现有 legacy，保留 |
| `/platform` | `/en/projects` | 308 | www | 现有 legacy，保留 |
| `/projects`、`/blog`、`/blog/*` | `/en/projects`、`/en/blog`、`/en/blog/:splat` | 308 | www | 现有无语言前缀规则，保留 |
| `/about`、`/en/about`、`/zh/about` | `/en`、`/en`、`/zh` | 308 | www | 现有 legacy，保留 |

### 1.2 `skill.agore.dev`（skill）

| 现 URL | 新 URL | 状态 | 归属 | 备注 |
| --- | --- | --- | --- | --- |
| `/` | `/en/skill` | 301 | skill | 旧语言选择器；默认 en |
| `/en`、`/zh` | `/{lang}/skill` | 301 | skill | 产品落地页 |
| `/en/docs`、`/zh/docs` | `/{lang}/skill/docs` | 301 | skill | 文档根 |
| `/en/docs/**`、`/zh/docs/**` | `/{lang}/skill/docs/**` | 301 | skill | 文档树；通配 |
| `/en/docs/**/x.md`、`/zh/...` | `/{lang}/skill/docs/**/x.md` | 301 | skill | 每页 Markdown；通配保留后缀 |
| `/llms.txt` | `/llms.txt` | 301 | skill | 旧文件是双语总索引；新根索引替代 |
| `/llms-full.txt` | `/llms.txt` | 301 | skill | 新形态没有产品级 full |
| `/en/docs/user/llms-full.txt` 等 4 个 section full | `/{lang}/skill/llms.txt` | 301 | skill | 旧 Fumadocs section full；新形态不生成 |
| `/llms.mdx/{lang}/docs/**` | `/{lang}/skill/docs/**` | 301 | skill | 旧逐页 Markdown 路由；路径顺序一致，可通配 |
| `/og/docs/{lang}/**/image.png` | `/{lang}/skill/og/docs/**/image.png` | 301 | skill | 文档 OG 图 |
| `/api/search` | `/en/skill/api/search.json` | 301 | skill | 旧索引是双语合并；新为 en 分片 |
| `/demos/*` | `/demos/*` | — | skill | 静态资源；旧 host 继续由旧项目服务，不 301（见 §3.5） |

### 1.3 `eval.agore.dev`（eval）

| 现 URL | 新 URL | 状态 | 归属 | 备注 |
| --- | --- | --- | --- | --- |
| `/` | `/en/eval` | 301 | eval | 旧根 302 → `/en`；新直接 301 |
| `/en`、`/zh` | `/{lang}/eval` | 301 | eval | 产品落地页 |
| `/en/docs`、`/zh/docs` | `/{lang}/eval/docs` | 301 | eval | 文档根 |
| `/en/docs/**`、`/zh/docs/**` | `/{lang}/eval/docs/**` | 301 | eval | 文档树 |
| `/docs`、`/docs/user/*`、`/docs/contributor/*` | `/zh/eval/docs`、`/zh/eval/docs/user/*`、`/zh/eval/docs/contributor/*` | 301 | eval | 旧无语言前缀默认 zh |
| `/llms.txt` | `/llms.txt` | 301 | eval | 旧文件基本是 zh 总索引 |
| `/llms-full.txt` | `/llms.txt` | 301 | eval | 新形态没有产品级 full |
| `/llms.mdx/docs/{lang}/**/content.md` | `/{lang}/eval/docs/**.md` | 301 | eval | **不能一条通配完成**：要剥掉 `/content.md`；用 118 条精确规则（§3.4） |
| `/og/docs/{lang}/**/image.png` | `/{lang}/eval/og/docs/**/image.png` | 301 | eval | 文档 OG 图 |
| `/api/search.json` | `/zh/eval/api/search.json` | 301 | eval | 旧索引基本 zh；新为 zh 分片 |
| `/docs/terminal/*`、`/docs/diagrams/*`、`/docs/tui-*.png`、`/demo.gif` | 同路径 | — | eval | 静态资源；不要被 `/docs/*` 页面规则误伤 |

### 1.4 新增的全局/产品级资源

| 新 URL | 状态 | 归属 | 说明 |
| --- | --- | --- | --- |
| `/llms.txt` | 200 | www（生成器） | 纯索引，≤2 KB，4 个入口 |
| `/llms-full.txt` | 200 | www（生成器） | 与 `/llms.txt` 同内容；或直接 301 到 `/llms.txt` |
| `/{lang}/docs` | 200 | www | 文档选择页（Skill / Eval） |
| `/{lang}/skill/llms.txt` | 200 | skill source | 只含该语言的页面清单 |
| `/{lang}/eval/llms.txt` | 200 | eval source | 只含该语言的页面清单 |
| `/{lang}/{product}/llms-full.txt` | **404** | — | 明确不生成；构建期断言 |
| `/{lang}/{product}/docs/**.md` | 200 | product source | 单页 Markdown |
| `/{lang}/{product}/docs.md` | 200 | product source | 文档根的 Markdown（对应 HTML `/{lang}/{product}/docs`） |
| `/{lang}/{product}/api/search.json` | 200 | product source | 每产品/语言一个搜索分片 |
| `/{lang}/{product}/og/docs/**` | 200 | product source | 每页 OG |
| `/{lang}/{product}/docs` | 200 | product source | 文档根（HTML） |

> 归属列是**逻辑归属**：方案 A 中所有页面路由物理上都在 `apps/www`，`skill`/`eval` 只保留 content/source；方案 B 才分别由三个 app 构建。

### 1.5 语言维度与“无语言前缀怎么跳”

`en` / `zh` 都覆盖以下五类：

| 类型 | en | zh |
| --- | --- | --- |
| 产品落地 | `/en/skill`、`/en/eval` | `/zh/skill`、`/zh/eval` |
| 文档 | `/en/skill/docs/**`、`/en/eval/docs/**` | `/zh/skill/docs/**`、`/zh/eval/docs/**` |
| llms | `/en/skill/llms.txt`、`/en/eval/llms.txt` | `/zh/skill/llms.txt`、`/zh/eval/llms.txt` |
| 搜索 | `/en/skill/api/search.json`、`/en/eval/api/search.json` | `/zh/skill/api/search.json`、`/zh/eval/api/search.json` |
| OG | `/en/skill/og/docs/**`、`/en/eval/og/docs/**` | `/zh/skill/og/docs/**`、`/zh/eval/og/docs/**` |

无语言前缀时：

| 请求 | 行为 | 说明 |
| --- | --- | --- |
| `/` | 302 `/en` | 保留现有 www 行为；不做 `Accept-Language`，静态站保持确定性 |
| `/projects` | 308 `/en/projects` | 保留现有 |
| `/blog`、`/blog/*` | 308 `/en/blog`、`/en/blog/:splat` | 保留现有 |
| `/docs` | 308 `/en/docs` | **精确匹配**；不要加 `/docs/*` |
| `/skill`、`/skill/*` | 308 `/en/skill`、`/en/skill/:splat` | 新增 |
| `/eval`、`/eval/*` | 308 `/en/eval`、`/en/eval/:splat` | 新增 |
| 旧 host `/` | 301 `/en/skill` 或 `/en/eval` | 见 §3 |
| 旧 host `/{lang}` | 301 `/{lang}/skill` 或 `/{lang}/eval` | 见 §3 |

**不要**做全局 `/*` → `/en/:splat`：它会把静态资源、`/api`、`/og`、`/llms.txt` 全部卷走；只枚举页面命名空间。

---

## 2. 技术形态：一个 app 还是三个 app

### 2.1 结论

**方案 A。** 理由不是“代码更少”，而是：

- 一个 `_next`、一个 `out/`、一个 404、一个 search/sitemap/llms/robots；没有跨 app 的合并脚本和资源冲突策略。
- 已拍板的 `/{lang}/{product}` 顺序，与 Next `basePath` 的“整条路由前缀”语义不一致；B 必须绕过 `basePath`，改路由或加边缘重写。
- 三个 app 的 `_redirects`、`404.html`、`index.html`、`_next` 都要合并；合并脚本会成为长期维护点。
- 一个 app 才能让根 `llms.txt` 在构建期直接读两个 source，不用跨 app 拼文件。

### 2.2 Spike 设置

位置：`/private/var/folders/4z/cwzzkq857rld3k2ssf3631yw0000gn/T/opencode/merge-spike`

```text
merge-spike/
  apps/skill/       # /[lang]/skill + /[lang]/skill/docs/x, assetPrefix /skill-assets
  apps/eval/        # /[lang]/eval  + /[lang]/eval/docs/x,  assetPrefix /eval-assets
  apps/basepath/    # basePath: '/skill' + /[lang], 用来验证 basePath 的真实 URL
  apps/combined/    # 一个 app 同时有 /[lang]/skill 和 /[lang]/eval
  merged/           # skill + eval 的 out 合成目录
  base-merged/skill # basePath 产物复制到 /skill 下
```

所有 app 都是 Next 16.4.6 + React 19.3.1，`output: 'export'`，用 `serve` 做静态服务器。命令：

```bash
cd /private/var/folders/4z/cwzzkq857rld3k2ssf3631yw0000gn/T/opencode/merge-spike
pnpm --dir apps/skill build
pnpm --dir apps/eval build
pnpm --dir apps/basepath build
pnpm --dir apps/combined build
```

### 2.3 B 的字面形态（`basePath: '/skill'`）不可行

`apps/basepath/next.config.mjs`：

```js
export default { output: 'export', basePath: '/skill' };
```

路由是 `app/[lang]/page.tsx`。构建结果：

```text
apps/basepath/out/en.html
apps/basepath/out/404.html
```

注意：**静态导出的文件路径没有加 `/skill` 前缀**，但 HTML 里的链接和资源带了：

```html
<a href="/skill/en/docs/x">x</a>
<script src="/skill/_next/static/chunks/....js"></script>
```

把 `out/` 复制到 `base-merged/skill/` 后：

```text
GET /skill/en        → 200
GET /skill/en/docs/x → 404（此 spike 没建该路由）
GET /en/skill        → 404
```

结论：`basePath` 把整个 app 放在 `/skill` 下，得到的是 **`/skill/en/...`**，不是已拍板的 **`/en/skill/...`**。B 如果只用 `basePath`，URL 形态直接错。

### 2.4 B 的可行变体：路由重排 + `assetPrefix` + 合并

`apps/skill` 的路由改成 `app/[lang]/skill/...`，不设 `basePath`，设：

```js
export default { output: 'export', assetPrefix: '/skill-assets' };
```

构建后 HTML 的页面链接仍是 `/en/skill/...`，静态资源变成 `/skill-assets/_next/...`。合并脚本把：

- `apps/skill/out/**`（去掉 `_next`、`404.html`、`_not-found*`）复制到 `merged/**`；
- `apps/skill/out/_next` 复制到 `merged/skill-assets/_next`；
- eval 同理，资源前缀 `/eval-assets`。

实测：

```text
GET /en/skill                                   → 200
GET /en/skill/docs/x                            → 200
GET /zh/eval                                    → 200
GET /zh/eval/docs/x                             → 200
GET /skill-assets/_next/static/chunks/....js    → 200
GET /eval-assets/_next/static/chunks/....js     → 200
GET /nope                                       → 404
```

所以 B **技术上可行**，但需要接受下面这些代价。

### 2.5 B 的失败模式（spike 实测）

| 失败模式 | 证据 | 影响 |
| --- | --- | --- |
| `basePath` 顺序错误 | `basePath:'/skill'` → `/skill/en`；`/en/skill` 404 | 与已拍板 URL 直接冲突；必须改路由，不能只设 basePath |
| `_next` 重复 | spike 每个 app 的 `out/_next` 都是 596 KB；assetPrefix 后变成两份 | 用户从主站进文档要重新下载框架；缓存收益消失 |
| `_next` 同名 chunk | 两个 app 的 7 个共享 chunk 同名且内容相同；CSS 名字不同 | 不隔离时“同名同内容”是安全的，但依赖内容哈希；未来不同构建不保证，显式 assetPrefix 更稳 |
| 公共资源冲突 | 两个 app 都有 `public/docs/shared.txt`；合并脚本保留 skill 的，eval 的静默丢失 | 真实项目里 `_redirects`、`index.html`、`404.html` 已经冲突；必须有冲突清单/失败策略 |
| 公共资源不被 assetPrefix 改写 | CSS 里 `url('/bg.png')` 构建后仍是 `url(/bg.png)`；`<img src="/...">` 也不改写 | assetPrefix 只解决 `/_next`；`public/` 仍共享根命名空间 |
| 404 只有一个 | 合并时排除了两个子 app 的 `404.html`，只剩根 404 | 产品内 404 无法区分；Cloudflare Pages 静态站只有一个根 404，除非上 Worker |
| 三套 sitemap/robots/llms | 每个 app 自带路由；合并后需要外部脚本统一生成 | 要么删掉子 app 的这些路由，要么在合并层覆盖；容易漏 |
| 三套构建漂移 | 三个 `next.config`、三份依赖、三个 `out/` | 版本/配置漂移；CI 复杂度高于 A |

### 2.6 A 的 spike 结果

`apps/combined` 一个 app，路由：

```text
app/[lang]/skill/page.tsx
app/[lang]/skill/docs/x/page.tsx
app/[lang]/eval/page.tsx
app/[lang]/eval/docs/x/page.tsx
```

一次 `pnpm --dir apps/combined build`，输出：

```text
apps/combined/out/en/skill.html
apps/combined/out/en/skill/docs/x.html
apps/combined/out/en/eval.html
apps/combined/out/en/eval/docs/x.html
apps/combined/out/zh/...
apps/combined/out/_next/...
apps/combined/out/404.html
```

实测：

```text
GET /en/skill           → 200
GET /en/skill/docs/x    → 200
GET /zh/eval            → 200
GET /zh/eval/docs/x     → 200
GET /shared.txt         → 200
GET /nope               → 404
```

- 一个 `_next`（596 KB，最小 app），没有合并脚本。
- 一个 404、一个公共根、一个 sitemap/llms 生成入口。
- 页面链接天然是 `/en/skill/...`，不需要 `assetPrefix`。

### 2.7 如果仍然选 B：必须写的合并策略

不是“复制三个 out”这么简单。合并脚本至少要：

1. **路由重排**：每个产品 app 的路由改成 `app/[lang]/{product}/...`；不要依赖 `basePath` 得到目标顺序。
2. **资源隔离**：每个 app 设唯一 `assetPrefix`（如 `/skill-assets`、`/eval-assets`），合并时把 `out/_next` 复制到对应前缀目录。
3. **公共资源冲突清单**：合并前扫描三个 `out/` 的顶层文件；`_redirects`、`index.html`、`404.html`、`_not-found*` 只允许根 app 拥有；其他冲突直接失败，不静默覆盖。
4. **404 归属**：只能保留根 `404.html`；产品内 404 用同一条根 404，或上 Worker 做路径级 404。
5. **统一生成**：sitemap/robots/llms/search 由合并后的脚本生成，子 app 不导出这些路由，避免三份互相覆盖。
6. **trailingSlash 一致**：三个 app 必须统一（建议都不加尾斜杠，匹配现有 `/en/docs/x` 形态）。
7. **`_headers` 合并**：一个根 `_headers`；子 app 的 headers 不生效。
8. **内容链接**：`assetPrefix` 不会改写正文里的 `/zh/docs/...` 绝对链接；仍需 §4 的改写。

### 2.8 选型结论

| 维度 | A（一个 app） | B（三个 app + 合并） |
| --- | --- | --- |
| URL 形态 | 原生 `/{lang}/{product}` | 必须路由重排，basePath 不可用 |
| 构建 | 一次 | 三次 + 合并脚本 |
| 资源 | 一份 `_next` | 每 app 一份；assetPrefix 隔离 |
| 404 | 一个根；A 可尝试路由级 not-found 做产品内 404 | 只能一个根 404 |
| 公共资源 | 一个根，冲突在源码期解决 | 合并期冲突，需清单/失败策略 |
| sitemap/llms/search | 一个生成器读两个 source | 三个 app 各自路由 + 合并层统一，易漏 |
| 回滚 | 一个 deployment | 三个 deployment + 合并产物 |
| 适用 | 推荐 | 只有“必须保留三个独立构建”时 |

**推荐 A。** 如果“保留三个 app 的独立构建”是硬约束，按 §2.7 做 B；但不要用 `basePath` 字面方案。

---

## 3. 301 迁移映射

### 3.1 总原则

- 页面：`301`（永久）。
- 有对应新地址的 Markdown/OG/llms：`301`。
- 没有对应地址的旧资源（`/_next/*`、旧 `api/search` 的浏览器缓存）：不强行 301，返回 404；旧 HTML 已经 301，浏览器会先跳到新页面。
- **不要写 `/*` 兜底**：Cloudflare 的 `_redirects` 会先于静态资源匹配，`/*` 会把 `/demos/*`、`/docs/terminal/*` 也 301 走。
- 每个旧 host 是独立 Pages 项目，所以各自一个 `_redirects`；`_redirects` 不支持按 host 匹配，但按项目隔离等效。
- 规则顺序：静态路径在前，动态/通配在后；`_redirects` 先匹配者生效。
- `agore.dev` 现有页面 URL 不变，不做 301；301 只针对两个旧 host，以及 www 的 legacy 别名（`/docs`、`/tools` 等）。

### 3.2 skill 旧 host：18 条

```text
# skill.agore.dev/_redirects
/                                         https://agore.dev/en/skill                     301
/en                                       https://agore.dev/en/skill                     301
/zh                                       https://agore.dev/zh/skill                     301

/en/docs/user/llms-full.txt               https://agore.dev/en/skill/llms.txt            301
/en/docs/contributor/llms-full.txt        https://agore.dev/en/skill/llms.txt            301
/zh/docs/user/llms-full.txt               https://agore.dev/zh/skill/llms.txt            301
/zh/docs/contributor/llms-full.txt        https://agore.dev/zh/skill/llms.txt            301

/en/docs.md                               https://agore.dev/en/skill/docs.md             301
/zh/docs.md                               https://agore.dev/zh/skill/docs.md             301
/en/docs                                  https://agore.dev/en/skill/docs                301
/zh/docs                                  https://agore.dev/zh/skill/docs                301
/en/docs/*                                https://agore.dev/en/skill/docs/:splat         301
/zh/docs/*                                https://agore.dev/zh/skill/docs/:splat         301

/llms.txt                                 https://agore.dev/llms.txt                     301
/llms-full.txt                            https://agore.dev/llms.txt                     301
/llms.mdx/:lang/docs/*                    https://agore.dev/:lang/skill/docs/:splat      301
/og/docs/:lang/*                          https://agore.dev/:lang/skill/og/docs/:splat   301
/api/search                               https://agore.dev/en/skill/api/search.json     301
```

说明：

- `:lang` 是一个路径段占位符；`:splat` 是剩余路径。skill 的 Markdown 旧路径与新路径顺序一致（`/{lang}/docs/...` → `/{lang}/skill/docs/...`），所以一条通配即可。
- `en/docs.md` / `zh/docs.md` 不会被 `/en/docs/*` 匹配（没有斜杠），必须单独写。
- 4 条 section full 必须在 `/en/docs/*` 之前，否则会被当成普通文档路径。
- 旧 skill 的 `/demos/*` 不写规则；继续由旧项目的 `public/demos` 服务（redirect-only 产物要带上这个目录，或接受旧缓存页资源 404）。
- 如果 Pages 对 `:lang` + `:splat` 的组合有限制，把两条通配展开成 en/zh 各一条，规则数 +2，仍远低于上限。

### 3.3 eval 旧 host：16 条通配 + 118 条精确

```text
# eval.agore.dev/_redirects
/                                         https://agore.dev/en/eval                      301
/en                                       https://agore.dev/en/eval                      301
/zh                                       https://agore.dev/zh/eval                      301

/en/docs.md                               https://agore.dev/en/eval/docs.md              301
/zh/docs.md                               https://agore.dev/zh/eval/docs.md              301
/en/docs                                  https://agore.dev/en/eval/docs                 301
/zh/docs                                  https://agore.dev/zh/eval/docs                 301
/en/docs/*                                https://agore.dev/en/eval/docs/:splat          301
/zh/docs/*                                https://agore.dev/zh/eval/docs/:splat          301

/docs                                     https://agore.dev/zh/eval/docs                 301
/docs/user/*                              https://agore.dev/zh/eval/docs/user/:splat     301
/docs/contributor/*                       https://agore.dev/zh/eval/docs/contributor/:splat 301

/llms.txt                                 https://agore.dev/llms.txt                     301
/llms-full.txt                            https://agore.dev/llms.txt                     301
/og/docs/:lang/*                          https://agore.dev/:lang/eval/og/docs/:splat    301
/api/search.json                          https://agore.dev/zh/eval/api/search.json      301

# 下面是 118 条精确规则（由脚本生成，不要手写），形如：
# /llms.mdx/docs/zh/user/tutorials/first-eval/content.md  https://agore.dev/zh/eval/docs/user/tutorials/first-eval.md  301
# /llms.mdx/docs/en/user/tutorials/first-eval/content.md  https://agore.dev/en/eval/docs/user/tutorials/first-eval.md  301
```

为什么 eval 的 Markdown 不能用通配：

- 旧路径是 `/llms.mdx/docs/{lang}/user/tutorials/first-eval/content.md`；
- 新路径是 `/zh/eval/docs/user/tutorials/first-eval.md`；
- 需要同时插入 `/eval`、去掉 `/content.md`。Cloudflare `_redirects` 的单 splat 不能可靠地做“中间替换 + 去后缀”，所以用 118 条精确规则。
- 118 = 59 zh 页面 + 59 en 页面（含 1 个英文入口 + 58 个 fallback）；从 `source.getPages()` 或现有 `llms.mdx` 的 `generateStaticParams` 生成。
- 如果不想写 118 条，可以用 Zone 级 Redirect Rule 的 `regex_replace`/`concat` 压成 1 条，但要在真实 zone 上验证语法；这会把“可审查的静态规则”变成“边缘表达式”，不推荐作为首选。
- 规则总数 16 + 118 = 134；Pages `_redirects` 上限 2,100，余量充足。

### 3.4 `agore.dev` 主站的规则变化

```text
# apps/www/public/_redirects
/                     /en                    302
/docs                 /en/docs               308
# 注意：不要加 /docs/*；会误伤 eval 的 /docs/terminal/*、/docs/diagrams/*
/skill                /en/skill              308
/skill/*              /en/skill/:splat       308
/eval                 /en/eval               308
/eval/*               /en/eval/:splat        308
/projects             /en/projects           308
/blog                 /en/blog               308
/blog/*               /en/blog/:splat        308
/tools                /en/projects           308
/tools/*              /en/projects           308
/platform             /en/projects           308
/about                /en                    308
/en/about             /en                    308
/zh/about             /zh                    308
```

变更点：

- 删除现有 `/docs`、`/docs/*` → `/en/projects` 的 308；`/docs` 改为文档选择页。
- 新增 `/skill`、`/eval` 的无语言别名。
- 保留 `/` 302、`/projects`、`/blog` 的现有行为。
- `/docs/*` 不建规则；如果未来要支持 `/docs/user`，必须先把 eval 的 `/docs` 资源搬走。

### 3.5 无法 1:1 映射的旧 URL

| 旧 URL | 新行为 | 原因 |
| --- | --- | --- |
| `skill.agore.dev/` | 301 `/en/skill` | 旧站是语言选择器；新根 `/` 属于 www，不能保留选择器 |
| `eval.agore.dev/` | 301 `/en/eval` | 旧站根 302 → `/en`；新根 `/` 属于 www |
| `*/llms.txt` | 301 `/llms.txt` | 旧文件是双语总索引；新根是纯索引，产品级是单语言 |
| `*/llms-full.txt` | 301 `/llms.txt` | 新形态明确不生成产品级 full |
| `*/en/docs/*/llms-full.txt` | 301 `/{lang}/skill/llms.txt` | 旧 Fumadocs section full；新不生成 |
| `eval.agore.dev/llms.mdx/docs/**/content.md` | 301 到新 `.md` | 需要去后缀 + 插产品段；118 条精确规则 |
| `agore.dev/docs` | 308 `/en/docs` | 旧语义是 projects；新是文档选择页，语义变了 |
| `skill.agore.dev/llms.mdx/...` | 301 到新 `.md` | 路径顺序一致，可通配；但旧页面里的相对资源可能失效 |
| `*/_next/*` | 404 | 旧构建资源不迁移；旧 HTML 已 301，缓存页可能短暂破图 |
| 旧 `*/api/search*` | 301 到新分片 | 旧索引是双语/整站，新索引是产品+语言分片；客户端需重新请求 |
| `eval.agore.dev/en/docs/**` 的 58 个 fallback | 200，但内容是中文 | 不是 301 问题；SEO 需要单独决定（§5.4） |

### 3.6 旧域名保留什么：推荐 redirect-only Pages 项目

两个选择：

1. **保留两个 Pages 项目，部署 redirect-only 产物**（推荐）
   - `redirects/skill/` 和 `redirects/eval/` 各放一个 `_redirects`、一个 `404.html`；
   - custom domain 继续指向旧项目；
   - 每次改动 `_redirects` 都走 PR，可审查、可回滚；
   - 旧项目不部署任何页面内容，不可能出现双 200。
2. **Zone 级 Bulk Redirects / Redirect Rules**
   - 少两个 Pages 项目；
   - 但规则在 Cloudflare 账号里，不在 git；118 条 Markdown 后缀规则需要 `regex_replace`，要线上验证；
   - 适合 301 稳定后（6–12 个月）再收敛。

**结论**：切换期用 redirect-only Pages 项目；观察 6–12 个月、旧 URL 流量归零后，再考虑 Bulk Redirects 并删除项目。不要直接把旧域名 CNAME 指到新项目——那会变成双 host 200。

redirect-only 产物要**替换**旧 `_redirects`，不是追加（旧 skill 的 `/ /en 302`、旧 eval 的 `/docs /zh/docs 302` 会和新的 301 冲突）。同时把 skill 的 `public/demos/**`、eval 的 `public/docs/**` 和 `public/demo.gif` 复制进 redirect-only 产物，避免旧缓存 HTML 请求资源时 404；`_next` 不复制，接受旧缓存页首屏跳转后由新站接管。

### 3.7 规则条数与限制

| 来源 | 规则数 | 说明 |
| --- | ---: | --- |
| skill 旧 host | 18 | 含 4 条 section full、2 条 `.md` 根、2 条文档根、2 条文档通配 |
| eval 旧 host | 134 | 16 条通配 + 118 条精确 Markdown |
| www 主站 | 15 | 现有 legacy + 新增 `/docs`、`/skill`、`/eval` |
| **合计** | **167** | 每个项目都远低于 2,100 上限 |

如果 eval 的 118 条用 Zone 级 regex 压成 1 条，总数可降到约 50 条；代价是可读性和可测试性。

### 3.8 规则测试

对每条规则至少验证：

```bash
# 旧 URL → 301 → 新 URL → 200
curl -sS -o /dev/null -D- https://skill.agore.dev/en/docs/user/tutorials/first-skill \
  | grep -iE '^HTTP|^location'
# 期望：301, location: https://agore.dev/en/skill/docs/user/tutorials/first-skill

curl -sS -o /dev/null -w '%{http_code}\n' -L https://skill.agore.dev/en/docs/user/tutorials/first-skill
# 期望：200

# 不能有链式 301（旧 → 新 → 另一个）
curl -sS -o /dev/null -D- -L --max-redirs 0 https://eval.agore.dev/zh/docs/user/reference/cli
# 期望：一次 301，目标直接 200
```

构建期再加一个静态检查：把旧 URL 清单（263 条）逐条套规则，断言每条都有目标、目标不被 `/*` 兜底、目标不在旧 host。

---

## 4. 内容与链接改写

### 4.1 真实统计

| 项目 | 数量 | 分布 |
| --- | ---: | --- |
| eval 绝对文档链接 | **390** | 60 个文件全部有；76 个不同目标；161 次指向 `glossary` |
| eval 绝对链接的语言 | 390 条全是 `/zh/docs` | 0 条 `/en/docs` |
| eval 静态资源引用 | **14** | 9 个文件；9 个 SVG、4 个 GIF、1 个 PNG；`session-dual.svg` 出现 2 次、`workflow.svg` 2 次 |
| eval 内容文件 | 60 | zh 59 + en 1；en 另有 58 个 fallback URL |
| skill 相对链接 | **314** | 108 个文件；95 个不同目标；4 条带 anchor |
| skill 绝对文档链接 | 0 | — |
| skill 内容文件 | 130 | en 65 + zh 65 |
| skill 公共 demos | 8 | `/demos/*.gif` 与 `/demos/*.mp4` |
| eval 公共 docs 资源 | 13 | `/docs/diagrams/*.svg`、`/docs/terminal/*.gif`、`/docs/tui-*.png` |

**eval 绝对链接的文件分布（前 10）：**

| 文件（相对 `vendor/agore-eval/docs/content/docs`） | 链接数 |
| --- | ---: |
| `zh/user/reference/glossary.mdx` | 28 |
| `zh/user/reference/config/environment.mdx` | 12 |
| `zh/user/how-to-guides/benchmarks/write-scorers.mdx` | 12 |
| `zh/user/how-to-guides/evaluate/evaluate-agent.mdx` | 11 |
| `zh/user/reference/config/benchmark.mdx` | 10 |
| `zh/user/how-to-guides/operate/run-and-report.mdx` | 10 |
| `zh/user/how-to-guides/evaluate/use-mcp.mdx` | 9 |
| `zh/user/how-to-guides/benchmarks/cases.mdx` | 9 |
| `zh/user/how-to-guides/operate/record-replay.mdx` | 8 |
| `zh/user/how-to-guides/benchmarks/metrics.mdx` | 8 |

**eval `/docs` 资源引用的文件分布（9 个文件，14 处）：**

| 文件 | 引用数 | 类型 |
| --- | ---: | --- |
| `zh/user/tutorials/first-eval.mdx` | 4 | 3 GIF + 1 PNG |
| `zh/contributor/explanation/architecture.mdx` | 3 | SVG |
| `zh/user/tutorials/tiny-mmlu.mdx` | 1 | GIF |
| `zh/user/index.mdx` | 1 | SVG |
| `zh/user/how-to-guides/operate/record-replay.mdx` | 1 | SVG |
| `zh/user/explanation/design.mdx` | 1 | SVG |
| `zh/user/explanation/black-box.mdx` | 1 | SVG |
| `zh/index.mdx` | 1 | SVG |
| `zh/contributor/reference/run-formats.mdx` | 1 | SVG |

### 4.2 eval 的 390 条链接：一次性脚本改写

所有 390 条都是 `](/zh/docs…`，目标是 `/zh/docs…`；新前缀是 `/zh/eval/docs…`。规则：

```text
](/zh/docs  →  ](/zh/eval/docs
```

- 60 个文件、390 处、76 个不同目标；一个全局替换即可，anchor 和 query 保留。
- 不需要逐条人工判断；用 git diff 审 390 行即可。
- `en/index.mdx` 里的 7 条 `/zh/docs` 是指向中文完整指南的；改写后仍指向 `/zh/eval/docs`，语义正确（英文入口明确说“完整指南在中文”）。
- 未来如果补英文翻译，再加一个 locale-aware resolver；本次不做“自动把 zh 链接换成 en”的魔法，避免把用户带到不存在的英文页。

建议脚本接口（本次不实现，只定义）：

```bash
node scripts/rewrite-doc-links.mjs --from=/zh/docs --to=/zh/eval/docs --dry-run
node scripts/rewrite-doc-links.mjs --from=/zh/docs --to=/zh/eval/docs --write
```

脚本只替换 Markdown 链接目标（`](...)`），不碰正文里的行内代码/示例；dry-run 输出文件数、替换数、diff 摘要。

### 4.3 skill 的 314 条相对链接：不改

- skill 的相对链接都是 `../reference/cli.mdx#anchor`、`./x.mdx` 这种，页面从 `/{lang}/docs/...` 移到 `/{lang}/skill/docs/...` 后，相对关系不变。
- `createRelativeLink` 继续工作；Fumadocs 会把 `.mdx` 链接解析到新 URL。
- 需要验证：没有 `../../../../` 越过 docs 根；跑断链检查即可。
- 314 条里 4 条带 anchor；anchor 不变。

### 4.4 eval 的 14 处 `/docs` 资源：不搬、不改

新文档路由是 `/{lang}/eval/docs/...`，**根 `/docs/...` 不再是文档路由**，所以 eval 的 `/docs/terminal/*.gif`、`/docs/diagrams/*.svg`、`/docs/tui-*.png` 不会冲突。

结论：

- 保留 `public/docs/**` 原路径，14 处引用不改。
- 不要在 `agore.dev` 加 `/docs/*` 的页面 301；只允许精确 `/docs` → `/en/docs`。
- 如果未来把 eval 资源搬到 `/{lang}/eval/assets/...`，再统一改 14 处 + 13 个文件；本次不做。
- 同理 skill 的 `/demos/*` 保留。

### 4.5 合并 app 时的 `public/` 处理

| 来源 | 路径 | 处理 |
| --- | --- | --- |
| www | `/favicon.svg`、`/app-icon.svg`、`/logo-*.svg`、`/og.png`、`/404.html`、`/index.html`、`/_redirects` | 根 app 保留 |
| skill | `/demos/*` | 复制到根 `public/demos`；`_redirects` 不复制（旧 host 单独） |
| eval | `/docs/**`、`/demo.gif` | 复制到根 `public/docs`、`/public/demo.gif`；`_redirects`、`index.html` 不复制 |
| 冲突 | 当前 skill/eval 的 `_redirects`、www/eval 的 `index.html`、各 app 的 `404.html` | 只保留根 app 的；构建脚本遇到其他冲突直接失败 |

### 4.6 代码里的 URL

需要改的硬编码：

- `apps/www/lib/projects.ts`：`domain: 'skill.agore.dev'` / `'eval.agore.dev'`、`url`。
- `apps/www/lib/i18n/{en,zh}.ts`：文案里的旧域名。
- `apps/skill/lib/layout.shared.tsx`、`apps/skill/app/[lang]/(home)/page.tsx`：生态菜单/footer。
- `apps/eval/lib/layout.shared.tsx`、`apps/eval/app/[lang]/(home)/page.tsx`：同上。
- `apps/skill/lib/shared.ts`、`apps/eval/lib/shared.ts`：`siteUrl`、`docsRoute`、`docsImageRoute`、`docsContentRoute`。
- `getPageMarkdownUrl` / `getPageImageUrl`：改为 `/{lang}/{product}/docs/...md`、`/{lang}/{product}/og/docs/...`。
- `gitConfig`：保留每个产品的 repo/branch，供“编辑此页”链接；一个 app 里按 product 查表。

### 4.7 链接改写后的验收

```bash
# 0 条旧前缀残留
rg -n '\]\(/(zh|en)/docs' apps/www/content || true

# 所有 Markdown 链接指向新前缀
rg -o --no-filename '\]\(/[^)]*\)' apps/www/content | sort -u | head

# 跑断链检查（导出后）
node scripts/check-links.mjs --out=apps/www/out
```

目标：断链 0；旧 `/zh/docs` 链接 0；所有相对链接在新路由下解析到 200。

---

## 5. SEO 与可发现性

### 5.1 单一 sitemap

- 路由：`app/sitemap.ts`，输出 `https://agore.dev/sitemap.xml`。
- 条目：**262 条**（不含 `/` 302、`/api`、`/llms`、`/og`、`.md`、RSS、manifest、robots）。
- 组成：

| 分组 | 条目 |
| --- | ---: |
| www：`/{lang}` ×2 | 2 |
| www：`/{lang}/projects` ×2 | 2 |
| www：`/{lang}/blog` ×2 | 2 |
| www：博客详情 ×2 | 2 |
| skill 落地 ×2 | 2 |
| skill 文档 ×130 | 130 |
| eval 落地 ×2 | 2 |
| eval 文档 ×118 | 118 |
| `/{lang}/docs` 选择页 ×2 | 2 |
| **合计** | **262** |

- 生成方式：一个数组拼接 `www` 固定路径 + `skillSource.getPages()` + `evalSource.getPages()` + 两个选择页；不要手写 262 条。
- 每条带 `alternates.languages`：`en`、`zh`、`x-default`（en）。
- `lastModified`：博客用 frontmatter 日期；文档用 frontmatter 的 `updated`（如果有），否则**省略**；不要用 `new Date()`，否则每次构建都变（现有 www sitemap 的静态路径就是这样，需要修）。
- 去重：`new Map(entries.map(e => [e.url, e]))`，和现有 www 一样。

### 5.2 canonical 与 hreflang

- 每页一个绝对 canonical：`https://agore.dev/{lang}/{product}/...`，自指。
- 每页 `alternates.languages`：en/zh 互指，`x-default` 指 en。
- `metadataBase = new URL('https://agore.dev')`；`canonical` 用绝对 URL，不要只写路径。
- 现状 bug：eval 的文档页线上 **没有 canonical、没有 hreflang**；源码 `apps/eval/app/[lang]/docs/[[...slug]]/page.tsx:55` 的 `generateMetadata` 只返回 title/description/OG。迁移时必须用统一 helper，不能各页手写。
- 验收：每个 HTML 恰好一个 `<link rel="canonical">`；每个页面 3 个 hreflang（en/zh/x-default）；canonical 与 sitemap 的 loc 一致。

### 5.3 `robots.txt`

- 一个 `app/robots.ts`：

```text
User-Agent: *
Allow: /
Disallow: /api/

Host: https://agore.dev
Sitemap: https://agore.dev/sitemap.xml
```

- 现状 skill/eval 的 `robots.txt` 只有 Cloudflare 注入的 content-signals 注释，没有 `Sitemap`；迁移后必须由 app 自己生成，并在上线后 `curl` 确认返回的是 app 的规则，而不是只有默认注释。
- 旧 host 的 robots 不再重要（301-only）；不要在旧 host 提交 sitemap。

### 5.4 eval 的 58 个英文 fallback：必须先拍板

- 事实：eval 只有 1 个英文文件（`en/index.mdx`），其余 58 个 `/en/docs/**` 是 `fallbackLanguage: 'zh'` 生成的中文内容，线上全部 200。
- 选项：
  1. **自指 canonical + hreflang**：保持 262 个规范页面；英文 URL 与中文内容重复，Google 可能视为重复/低质，但 URL 稳定。
  2. **canonical 指向中文 + `noindex,follow`**：SEO 更干净；sitemap 少 58 条（约 204），英文用户仍能访问，但不进索引；等翻译完成再放开。
- 建议：**本次按 1 实施**（自指 canonical + hreflang），保持 262 条 sitemap 与已定 URL 稳定；同时把这 58 条标成“待翻译”。如果 SEO 优先级更高，再切 2（canonical 到 zh + noindex），sitemap 变 204、URL 总数不变，但需要改 §5.1/§5.7 的计数。
- 这是 URL 方案之外唯一需要产品/内容拍板的点；不要用 `hreflang` 把中文 fallback 标成英文翻译。

### 5.5 根 `/llms.txt` 的 2 KB 预算

目标结构（≤2,048 字节）：

```markdown
# Agore

> Agent skills and evaluation documentation. Fetch one product/language index; do not fetch the whole corpus.

## Indexes

- [Agore Skill — English](https://agore.dev/en/skill/llms.txt): 65 pages.
- [Agore Skill — 中文](https://agore.dev/zh/skill/llms.txt): 65 pages.
- [Agore Eval — English](https://agore.dev/en/eval/llms.txt): 59 pages (Chinese fallback).
- [Agore Eval — 中文](https://agore.dev/zh/eval/llms.txt): 59 pages.

## Rules

- Fetch one index, then one `.md` page at a time.
- Do not request `llms-full.txt`; no per-product full file exists.
```

- 只列 4 个入口；不列 248 篇文档。
- 链接用绝对 URL（根文件可能被复制/镜像；绝对 URL 最稳）。
- `/llms-full.txt` 与它同内容（或 301 到它）；不要在这里放全量。
- 构建期断言：`wc -c ≤ 2048`；恰好 4 个产品/语言链接；不含 `/docs/` 页面链接。

### 5.6 产品级 llms 的 10 KB 预算

`/{lang}/{product}/llms.txt`：

```markdown
# Agore Skill — English

> 65 pages. Base URL: https://agore.dev/

- [Getting started](/en/skill/docs/user/tutorials/first-skill.md): ...
- [CLI reference](/en/skill/docs/user/reference/cli.md): ...
```

- 只含该语言的页面；`en` 文件里不出现指向 `/zh/` 的链接，`zh` 文件里不出现指向 `/en/` 的链接。
- 用 `Base URL:` + 相对链接；v2.1 支持，文件更小、镜像可用。
- 每页一行，标题 + `.md` 链接 + 一句描述；目标 ≤10 KB，硬上限 12 KB。
- 不列 section `llms-full.txt`；当前 skill 的 llms 里混入了 `/en/docs/user/llms-full.txt` 这类条目，新生成器必须过滤。
- 必须覆盖所有导出的页面：当前 skill 的 llms 漏了 `record-vhs-demos`（2 个 URL），eval 的 llms 漏了 58 个英文 fallback；新生成器用 `source.getPages(locale)` 或导出清单，断言“每个 200 页面恰好出现一次”。

### 5.7 构建期断言清单

放到 `scripts/check-url-plan.mjs`（本次不实现）：

```text
1.  /llms.txt 存在，≤ 2048 字节，恰好 4 个 (product, lang) 链接。
2.  /llms-full.txt 与 /llms.txt 同内容，或 301；≤ 2048 字节。
3.  /en/**/llms.txt 不含指向 "/zh/" 的链接；/zh/**/llms.txt 不含指向 "/en/" 的链接。
4.  /{lang}/{product}/llms.txt ≤ 12 KB；条目数 = 该产品该语言的导出页面数。
5.  /{lang}/{product}/llms-full.txt 不存在（404）。
6.  sitemap.xml 恰好 262 个 <loc>；每个 loc 在 out/ 里有 HTML；无旧 host。
7.  每个 HTML 恰好 1 个 canonical；3 个 hreflang；canonical = sitemap loc。
8.  263 条旧 URL 全部命中 301 映射；目标 200；无链式 301。
9.  out/ 里没有旧的 /llms.mdx 路由；所有 .md 链接 200。
10. 搜索分片 gzip ≤ 500 KB/片；总和不作为首屏加载。
```

---

## 6. 搜索索引

### 6.1 现状体积（线上实测）

| 站 | raw | gzip |
| --- | ---: | ---: |
| skill `/api/search` | 4,807,303 B | 926,117 B（约 904 KiB） |
| eval `/api/search.json` | 4,286,825 B | 731,652 B（约 715 KiB） |
| 合计 | 9,094,128 B（约 8.7 MiB） | 1,657,769 B（约 1.58 MiB） |

注：用户提到的 eval “5.2 MB”是较早基线；当前线上是 4.29 MB raw。以实测为准。

### 6.2 预算与形态

- 如果整份加载：首屏搜索要 1.58 MiB gzip，移动端偏重；不建议。
- 按产品 + 语言分片：
  - skill en：约 2.4 MB raw / 0.46 MB gzip；
  - skill zh：约 2.4 MB raw / 0.46 MB gzip；
  - eval zh：约 2.1 MB raw / 0.36 MB gzip；
  - eval en：如果保留 fallback，约 2.1 MB raw / 0.36 MB gzip；如果只索引 1 页，约 40 KB。
- 结论：**按 `/{lang}/{product}/api/search.json` 懒加载当前产品/语言分片**；跨产品搜索在用户显式切换时再拉另一个分片。
- 每片硬预算 **≤500 KB gzip**；超过就按 `user` / `contributor` 再切，或减少索引字段（只留 title/headings/excerpt）。
- 搜索 UI：同源 fetch，无 CORS；`Cache-Control: public, max-age=0, must-revalidate` + CDN 长缓存；文件名带构建哈希，避免旧索引。

### 6.3 索引生成

- 一个生成器，按 `product × locale` 从 `source.getPages(locale)` 生成；不要用当前 `staticGET` 的“全语言一份”。
- 每条记录至少：`id`（稳定 URL）、`title`、`description`、`content`、`url`、`product`、`locale`。
- URL 用新路径：`/{lang}/{product}/docs/...`；`.md` 不作为搜索目标。
- 构建后断言：4 个分片存在、200、gzip 预算、`url` 全部以新前缀开头、无旧 host。
- 旧 `/api/search` / `/api/search.json` 301 到默认分片；不要保留整站旧索引。

---

## 7. 部署形态

### 7.1 最终项目

| 项目 | 域名 | 内容 | 构建 |
| --- | --- | --- | --- |
| `agore-dev`（新，或复用现有 `agore-dev`） | `agore.dev` | 合并后的唯一站点 | `apps/www`（可改名 `apps/site`），`pnpm build`，输出 `out` |
| `agore-skill-redirect` | `skill.agore.dev` | 只有 `_redirects` + `404.html` | `redirects/skill`，输出 `.` |
| `agore-eval-redirect` | `eval.agore.dev` | 只有 `_redirects` + `404.html` | `redirects/eval`，输出 `.` |

- 生产项目：一个；旧的两个只做 301，不再有页面内容。
- 自定义域：`agore.dev` 绑新项目；`skill.agore.dev`、`eval.agore.dev` 继续绑旧项目（redirect-only）。
- 证书：`*.agore.dev` 通配符继续有效；旧 host 的 custom domain 不删，直到 301 观察期结束。
- Preview：新项目一个 preview 覆盖全部；旧项目不需要 preview。
- 回滚：新项目用 Pages deployment 历史回滚；旧项目保留最后一个内容版本 + redirect-only 版本，必要时切回。

### 7.2 与 monorepo 的关系

推荐用 `apps/www` 作为唯一 deployable（可改名为 `apps/site`）：

```text
apps/www/
  app/[lang]/...                         主站/博客
  app/[lang]/docs/page.tsx               文档选择页
  app/[lang]/[product]/page.tsx          产品落地
  app/[lang]/[product]/docs/[[...slug]]/page.tsx
  app/[lang]/[product]/og/docs/[...slug]/route.tsx
  app/[lang]/[product]/api/search.json/route.ts
  app/llms.txt/route.ts
  app/[lang]/[product]/llms.txt/route.ts
  app/llms-full.txt/route.ts
  app/sitemap.ts
  app/robots.ts
  content/skill/{en,zh}/...
  content/eval/{zh,en}/...
  lib/source.skill.ts
  lib/source.eval.ts
  lib/products.ts
```

- `apps/skill`、`apps/eval` 先保留为内容/组件来源；迁移阶段 6 后删除，或降级为“只放 content 的包”。
- `packages/docs`：共享 MDX 组件、Terminal/Mermaid/ImageZoom、搜索辅助；`packages/ui`、`packages/brand` 不动。
- `apps/www` 需要新增 `fumadocs-core` / `fumadocs-mdx` / `fumadocs-ui` 依赖，并把 skill 的 docs shell/主题迁入；Tailwind 的 `@source` 要覆盖 `packages/docs` 和 `packages/ui`（沿用现有规则）。
- 每页 `.md` 由构建期 generator 直接写 `out/`（推荐），或保留 `/llms.mdx/...` 内部路由 + postbuild 复制；不要在同一路径同时放 `page.tsx` 和 `route.ts`（Next 不允许同段 page/route 冲突）。
- `scripts/docs-sync.mjs`：目标从 `apps/skill/content`、`apps/eval/content` 改为 `apps/www/content/{skill,eval}`；仍然从 `vendor/` 同步。
- 不引入 Turborepo；一个 app 的构建不需要。
- `pnpm -r build` 仅用于 typecheck/预览；生产只构建一个 app。

### 7.3 Cloudflare 配置要点

- 新项目：Root 仓库根（或 `apps/www`）；Build `pnpm docs:sync && pnpm --filter @agore/www build`；Output `apps/www/out`（Root=`apps/www` 时 Output `out`）；环境变量 `NEXT_PUBLIC_SITE_URL=https://agore.dev`。内容同步必须在 Next build 之前，不能只跑 `next build`。
- 旧项目：Root `redirects/skill` / `redirects/eval`，Build 可空/`exit 0`，Output `.`；确保 `_redirects` 被部署。
- `_headers`：新项目一个；`/_next/static/*` 长缓存；HTML `max-age=0, must-revalidate`；`/llms.txt` 与 `.md` 短缓存/可重验证；搜索 JSON 带构建哈希。
- `_redirects`：新项目只放主站 legacy 规则；旧项目各自的规则见 §3。
- 404：新项目根 `404.html`；产品内 404 优先用 Next `not-found` 边界。如果静态导出最终只产出根 404，就统一用根 404，不要为每个产品造静态 404 路径。
- 监控：旧 host 的 301 日志、404 日志；新站 sitemap 抓取；Search Console。

---

## 8. 分阶段步骤 + 验收

每个阶段都能独立构建、部署 preview、回滚；生产 DNS 只在阶段 6 动。

| 阶段 | 生产影响 | 回滚方式 |
| --- | --- | --- |
| 0 | 只读基线 | 无 |
| 1 | 无（preview） | 删分支 |
| 2 | 无（preview） | 删分支；旧 skill 仍在线 |
| 3 | 无（preview） | 删分支；旧 eval 仍在线 |
| 4 | 无（preview） | 删分支 |
| 5 | 无（preview） | 删 preview |
| 6 | 切换 + 301 | 旧项目恢复内容版本、撤 301；新项目回滚 deployment；DNS 未动 |
| 7 | 只清理 | 恢复旧 app 构建配置；保留 redirects |

### 阶段 0：基线与冻结

- 抓旧站 263 个 URL：状态码、canonical、hreflang、title、`llms.txt` 链接。
- 冻结内容（skill/eval vendor 子模块指向固定 commit）。
- 产出 `redirects/skill/_redirects`、`redirects/eval/_redirects` 初稿 + 旧 URL → 新 URL 映射表。
- 修复内容同步（`scripts/docs-sync.mjs`）到 `apps/www/content/{skill,eval}`；这是迁移前置，不要和 URL 切换同一次做。

验收：

```bash
# 旧站基线
curl -sS https://agore.dev/sitemap.xml | grep -c '<loc>'        # 8
curl -sS https://skill.agore.dev/llms.txt | wc -c               # 21484
curl -sS https://eval.agore.dev/llms.txt | wc -c                # 9265
```

### 阶段 1：一个 app 的骨架（A）

- 在 `apps/www` 加 `app/[lang]/[product]` 路由与 `products` 注册表；先放占位页。
- 加 `lib/source.skill.ts`、`lib/source.eval.ts`（空 source 也可），验证路由、i18n、404、静态导出。
- 构建 preview；不接内容、不改 DNS。

验收：

```bash
pnpm --dir apps/www build
find apps/www/out -name '*.html' | sort
# 期望包含 en/skill.html、zh/skill.html、en/eval.html、zh/eval.html、en/skill/docs/x.html ...
node scripts/check-links.mjs --out=apps/www/out
```

回滚：删除阶段 1 分支；旧站不受影响。

### 阶段 2：skill 迁入

- 同步 skill 内容到 `apps/www/content/skill`；接 `source.skill`。
- 路由：`/{lang}/skill`、`/{lang}/skill/docs/**`；OG、`.md`、搜索分片。
- 314 条相对链接不改；跑断链。
- 旧 skill 站仍在生产；只部署 preview。

验收：

```bash
# 132 个 skill 页面（2 落地 + 130 文档）
find apps/www/out/en/skill apps/www/out/zh/skill -name '*.html' | wc -l
# 每个 .md 200
curl -sS -o /dev/null -w '%{http_code}\n' "http://127.0.0.1:PORT/en/skill/docs/user/tutorials/first-skill.md"
node scripts/check-links.mjs --out=apps/www/out
```

### 阶段 3：eval 迁入

- 同步 eval 内容；接 `source.eval`（`fallbackLanguage: 'zh'`）。
- 跑 `rewrite-doc-links`：390 条 `/zh/docs` → `/zh/eval/docs`；审 diff。
- 保留 `/docs/**` 静态资源；不要加 `/docs/*` 页面规则。
- 新 `/{lang}/eval/docs/**`、OG、`.md`、搜索分片。
- 决定 §5.4 的 58 个英文 fallback：自指 canonical 或 noindex。

验收：

```bash
# 120 个 eval 页面（2 落地 + 118 文档）
find apps/www/out/en/eval apps/www/out/zh/eval -name '*.html' | wc -l
# 旧前缀 0
rg -n '\]\(/zh/docs' apps/www/content/eval || true
# 资源 200
curl -sS -o /dev/null -w '%{http_code}\n' "http://127.0.0.1:PORT/docs/terminal/first-eval.gif"
```

### 阶段 4：agent / SEO / 搜索统一

- 根 `llms.txt` / `llms-full.txt`；产品级 `llms.txt`；每页 `.md`。
- 一个 `sitemap.ts`（262 条）、一个 `robots.ts`、统一 canonical/hreflang。
- 搜索分片 `/{lang}/{product}/api/search.json`；旧 `/api/search*` 301。
- 加 `scripts/check-url-plan.mjs`，跑 §5.7 的 10 条断言。

验收：

```bash
wc -c apps/www/out/llms.txt                    # ≤ 2048
grep -c 'llms.txt' apps/www/out/llms.txt       # 4
! rg -n '\]\(/zh/' apps/www/out/en/skill/llms.txt
! rg -n '\]\(/en/' apps/www/out/zh/skill/llms.txt
test ! -e apps/www/out/en/skill/llms-full.txt
grep -c '<loc>' apps/www/out/sitemap.xml       # 262
```

### 阶段 5：全量 preview 验收

- 在 `*.pages.dev` 上跑完整清单：262 个规范页面 200、`/` 302、旧 263 条 301 映射 dry-run、断链 0、canonical 唯一、hreflang 3 个、llms 断言、搜索预算。
- 用 Chrome/curl 抽查 skill/eval 的 en/zh、文档根、最深页面、`.md`、OG、搜索。
- 对比旧站正文/代码块/资源；修复差异。

验收脚本（示例）：

```bash
BASE=https://<preview>.pages.dev
# 262 个规范页面
while read -r u; do
  code=$(curl -sS -o /dev/null -w '%{http_code}' "$BASE$u")
  [ "$code" = 200 ] || echo "FAIL $code $u"
done < urls-262.txt
# / 302
[ "$(curl -sS -o /dev/null -w '%{http_code}' "$BASE/")" = 302 ] || echo FAIL root
```

### 阶段 6：切换与 301

- 新项目部署到 `agore.dev`；先确认 preview 全部通过。
- 旧项目部署 redirect-only 产物；确认 301 规则生效。
- Search Console：Domain property 覆盖 `agore.dev`；为 `/docs/skill/`、`/docs/eval/` 建 URL-prefix property 观察；提交新 sitemap；不需要 Change of Address（同一注册域内的路径变化）。
- 观察 48 小时：旧 301 无链式、无 404；新站 5xx/404 日志；搜索索引。
- 回滚：旧项目恢复最后一个内容版本 + 撤 301；新项目回滚 deployment；DNS 未动，回滚快。

验收：

```bash
# 旧 URL 全部 301 到正确目标
curl -sS -o /dev/null -D- https://skill.agore.dev/en/docs/user/tutorials/first-skill | grep -i '^location'
# 期望 https://agore.dev/en/skill/docs/user/tutorials/first-skill
curl -sS -o /dev/null -w '%{http_code}\n' -L https://skill.agore.dev/en/docs/user/tutorials/first-skill
# 期望 200
```

### 阶段 7：清理

- 删除 `apps/skill`、`apps/eval` 的 deployable 配置；保留内容/组件来源或迁移到 `packages/docs`。
- 更新 `apps/www/lib/projects.ts`、i18n 文案、footer、README、npm 描述里的旧域名。
- 旧项目保持 redirect-only 至少 12 个月；旧 URL 流量归零后再考虑 Bulk Redirects / 删除项目。
- 删除临时 spike（仓库外）。

验收：

```bash
# 全仓无旧域名硬编码（除 redirects/文档/历史）
rg -n 'skill\.agore\.dev|eval\.agore\.dev' apps packages --glob '!**/out/**' || true
# 旧域名不再返回 200 内容
for h in skill.agore.dev eval.agore.dev; do
  [ "$(curl -sS -o /dev/null -w '%{http_code}' https://$h/)" = 301 ] || echo "FAIL $h"
done
```

---

## 9. Spike 附录：可复现证据

### 9.1 `basePath` 的真实行为

```bash
cd /private/var/folders/4z/cwzzkq857rld3k2ssf3631yw0000gn/T/opencode/merge-spike
pnpm --dir apps/basepath build
find apps/basepath/out -name '*.html'
# apps/basepath/out/en.html
grep -o 'href="[^"]*"' apps/basepath/out/en.html | head
# href="/skill/en/docs/x"
mkdir -p base-merged && cp -R apps/basepath/out base-merged/skill
npx serve base-merged -l 4012
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4012/skill/en      # 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4012/en/skill      # 404
```

结论：`basePath` 的 URL 顺序是 `/{basePath}/{lang}`，不是 `/{lang}/{basePath}`。

### 9.2 `assetPrefix` + 合并

```bash
pnpm --dir apps/skill build
pnpm --dir apps/eval build
# 合并脚本：跳过 _next/404.html/_not-found/index.html/_redirects
# 复制 out/_next → merged/skill-assets/_next、merged/eval-assets/_next
npx serve merged -l 4010
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4010/en/skill          # 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4010/zh/eval/docs/x    # 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4010/skill-assets/_next/static/chunks/....js # 200
```

合并冲突实测：两个 app 都有 `public/docs/shared.txt`；合并脚本保留 skill 的，eval 的丢失（`same:false`）。真实项目里同类冲突是 `_redirects`、`index.html`、`404.html`。

### 9.3 一个 app

```bash
pnpm --dir apps/combined build
npx serve apps/combined/out -l 4011
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4011/en/skill          # 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4011/en/skill/docs/x   # 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4011/zh/eval           # 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4011/zh/eval/docs/x    # 200
```

### 9.4 `assetPrefix` 不改写 public 资源

```css
body { background-image: url('/bg.png'); }
```

构建后 CSS 仍是：

```css
url(/bg.png)
```

`<img src="/...">` 也不改写。所以 B 的 `public/` 仍然是三个 app 共享根命名空间；A 没有这个问题。

---

## 10. 需要拍板/注意的点

1. **A vs B**：本文推荐 A。只有“必须保留三个独立构建”时选 B；B 必须按 §2.7 做，不能用 `basePath` 字面方案。
2. **eval 的 58 个英文 fallback**：本文按选项 1（自指 canonical，262 条可索引）实施；如果选选项 2（canonical 到 zh + noindex，sitemap 约 204 条），需要同步改 §5.1/§5.7 的计数。这是 URL 方案之外唯一影响 sitemap 数量的内容决策。
3. **`agore.dev/docs` 语义**：从“308 → projects”改为“308 → docs 选择页”；旧链接会看到新内容。如果必须保留旧语义，需单独确认。
4. **根 `/llms-full.txt`**：同内容还是 301；两者都可，本文建议同内容（兼容 agent 探测），但构建期断言 ≤2 KB。
5. **旧 host 保留期**：建议 12 个月；期间 redirect-only Pages 项目，之后可换 Bulk Redirects。
