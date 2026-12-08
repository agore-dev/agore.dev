# Agore 域名策略：多子域名 vs 多子路径，以及 llms.txt 的作用域

> 状态：调研与决策建议。**本文只新增 `docs/domain-strategy.md`，不改 `apps/`、`packages/`、Cloudflare 设置或 DNS，不 push。**
>
> 时间：2026-12-08。基线：`a25d402`（monorepo）。
>
> 证据来源：本地 TanStack clone（`/private/var/folders/4z/cwzzkq857rld3k2ssf3631yw0000gn/T/opencode/tanstack-ref`，下文路径均相对该目录）、线上 `curl` / `md5` 实测、`llmstxt.org` v2.1 与 Changes 原文、Google Search Central / Cloudflare / Next.js / MDN 文档，以及本仓库三个 app 的源码与线上行为。
>
> 与既有文档的关系：`merge-plan.md` §1/§2 仍是 TanStack 研究与三站盘点的基线；`monorepo-plan.md` 的 §0、§2.4、§6 在 **URL 与部署形态** 上被本文修正，monorepo 的代码组织本身不变。本文不复述页面清单，只回答“为什么”和“新证据”。

---

## 0. 结论

**推荐：把 `skill.agore.dev` 与 `eval.agore.dev` 迁到 `agore.dev` 的子路径，最终只保留一个 origin、一个 Cloudflare Pages 生产项目、一个构建产物。**

目标形态：

```text
https://agore.dev/{lang}                     主站（不变）
https://agore.dev/{lang}/skill               产品落地页
https://agore.dev/{lang}/eval                产品落地页
https://agore.dev/{lang}/docs/skill/...      skill 文档
https://agore.dev/{lang}/docs/eval/...       eval 文档
https://agore.dev/llms.txt                   唯一的根级 agent 入口（索引）
https://agore.dev/llms-full.txt              可选的根级摘要/索引，不放全量语料
```

三条核心理由：

1. **AI 消费的发现路径只有一条。** agent 默认探测的是它拿到的那个 origin 的 `/llms.txt`。一个根入口能把两个产品、两种语言、248 篇文档全部索引到；三个子域名则要求 agent 先知道另外两个 host 存在。TanStack 的根 `llms.txt` 就是这种“一个 origin 做路由层”的实现（§2.6）。
2. **一个 origin 才有一个站点、一套抓取/索引/搜索/会话。** 不是“子域名会丢 PageRank”这种流传的说法（Google 明确说没有偏好，§1.2），而是：三个 host 会被分别学习、分别验证、分别配置，重复内容、搜索索引、主题/语言偏好、分析归属都要跨源处理。当前三站已经出现了结构性漂移：eval 线上没有 canonical、没有 hreflang、没有 sitemap；skill 和 eval 都没有 sitemap；两个站点的 `robots.txt` 只有 Cloudflare 注入的注释（§4.1 有实测）。
3. **现在是迁移成本最低的时刻。** 项目还新，外链少，URL 还没被大量引用；越晚迁，301 面、外链面和搜索历史越贵。

代价（量级）：

- **中等**，单人约 **1–2 周**：80% 在“把两个 docs app 合进一个可部署 app”和 eval 的绝对链接/资源改写；301、DNS、证书是小时级。
- 具体代码面：eval 有 **390 条** `](/zh/docs` 或 `](/en/docs` 绝对链接、**14 处** `/docs/...` 静态资源引用、以及一组会和新 `/docs` 前缀冲突的 `_redirects`；skill 有 **314 条**相对链接，基本可平移（§4.1、§4.4）。
- 不改的部分：`agore.dev` 主站 URL、博客 URL、三个产品的 Git 仓库与 monorepo 结构。

**什么条件下应该改回子域名**：某个产品需要独立的 SERP 站点名/品牌、独立登录与 Cookie 边界、不同技术栈/平台（例如 Shopify 这类电商）、独立团队/账号/法律实体，或需要故障隔离。此时**只把那个产品**放到子域名，文档仍可留在路径上；不要为了“URL 好看”或“少改代码”而分子域名。详见 §4.7。

**如果暂时不迁移**：至少做“现状+”：根 `agore.dev/llms.txt` 聚合索引、给 skill/eval 补 sitemap 与 canonical/hreflang、统一 analytics。这是 fallback，不是本文推荐。

---

## 1. 优缺点对比

### 1.1 先纠正三个常见误区

**误区一：“子域名会分散/丢失域名权重。”**
Google 的官方口径是：从索引和排名角度，子域名与子目录**没有偏好**，选哪个取决于你的组织方式；`301` 会把排名信号传递到新地址；Search Console 的 Domain property 本来就聚合所有子域名与协议（`https://developers.google.com/search/help/crawling-index-faq`，2026-12-07 更新）。John Mueller 也明确说过子域名需要单独验证、单独学习抓取，但“对大多数情况只是头几天的形式问题”。

所以真正的差别不是“权重被切开”，而是：

- 两个 host 同时 200 且没有 canonical/301 时，它们是两个 URL 空间，外部链接、抓取预算、索引状态各自独立；
- 跨产品内链在子域名方案里是外链，在子路径方案里是内链；
- 迁移时用 `301` 能合并，但**并行服务不会自动合并**。

**误区二：“子路径在 SEO 上一定更好。”**
也不对。Google 的 site name 明确**不支持子目录级别**：`https://example.com/news` 不能有自己的站点名，只有 domain 或 subdomain 的首页可以（`https://developers.google.com/search/docs/appearance/site-names`）。也就是说：

- 子路径：所有产品在 SERP 里共享 `Agore` 这个站点名；
- 子域名：`skill.agore.dev` 可以在自己的首页放 `WebSite` 结构化数据，争取显示 `Agore Skill`。

如果产品的长期目标是独立品牌认知，这是子域名唯一无法被路径替代的硬优势。Agore 目前是“一个 umbrella brand + 两个产品”，产品名是 `Agore Skill` / `Agore Eval`，不是独立品牌，所以这个优势现在不成立；等它成立时再单独迁那一个产品（§4.7）。

**误区三：“`/llms.txt` 必须放在 origin 根。”**
这是 v1 时代的约定，不是现在的规范。`llms.txt` v2（2026-08）明确：文件可以放在站点根，也可以放在任意子路径，**覆盖该路径下的页面，多个文件同时适用时 agent 用最具体的那个**；v2.1（2026-11）又加了 `Base URL:` 与相对链接。原文见 §3.1。根路径仍然是**发现约定**（agent 默认先试 `/llms.txt`），但不是唯一合法位置。

### 1.2 SEO

| 子维度 | 多子域名 | 多子路径 | 对 agore 的含义 |
| --- | --- | --- | --- |
| 站点单位与抓取 | 三个 host 被当作三个站点分别学习、分别验证、分别看抓取 | 一个 host、一个站点、一套抓取 | 248 页规模下抓取预算不是瓶颈，但“一个地方配置正确”很重要 |
| 外链与信号 | 外链指向哪个 host 就留在哪个 host；只有 301 才合并 | 所有内链天然是站内；外链集中到一个 host | 现在外链少，迁移便宜；越晚越贵 |
| canonical | 每个 host 自指；跨 host canonical 是 hint，且容易被冲突信号覆盖 | 每篇文档一个 URL，自指 canonical 最简单 | 子路径直接消灭“同一文档两个 canonical”的问题 |
| hreflang | en/zh 必须跨 host 互指，绝对 URL，容易漏 | en/zh 同一 host，只换语言前缀 | 现状 skill 有 hreflang，eval 线上完全没有（§4.1） |
| sitemap 提交 | 三个 sitemap、三个 Search Console 提交流程 | 一个 sitemap 覆盖 263 个 URL | 现状 skill/eval 的 `/sitemap.xml` 都是 404 |
| SERP 品牌呈现 | 可有独立 site name（subdomain 级） | 共享 domain 的 site name，子目录不能单独命名 | 这是子域名真正的优势；见 §1.1 误区二 |
| 重复内容风险 | 两个 host 同时 200 就重复；靠 canonical/301 收敛 | 结构上只有一个 URL | 迁移过渡期必须 301，不能长期双服务 |
| Search Console 报表 | Domain property 聚合；也可为每个子域建 URL-prefix property | Domain property + 按 `/docs/skill/`、`/docs/eval/` 建 URL-prefix property 即可分账 | 报表分离不是选子域名的理由 |

**结论**：SEO 不是“路径一定赢”，而是“路径把重复、canonical、hreflang、sitemap 的出错面从三套减到一套”；子域名唯一不可替代的是独立 site name。Agore 当前不需要独立 site name。

### 1.3 运行时

| 子维度 | 多子域名 | 多子路径 | 对 agore 的含义 |
| --- | --- | --- | --- |
| Cookie | 默认 host-only；要共享必须显式 `Domain=.agore.dev`；`__Host-` 前缀禁止 Domain，不能共享 | 同 origin，天然共享；`__Host-` 可用 | 现在没有登录，但将来加账号/偏好时差别很大 |
| localStorage / IndexedDB | **严格按 origin 隔离**（MDN）；跨子域不能直接读，需要 iframe/postMessage 桥 | 同 origin，直接共享 | 主题、语言偏好、文档宽度、搜索历史、关闭过的提示都会在跨子域时重置 |
| CORS | same-site ≠ same-origin；`fetch` 仍要 CORS；带 credentials 时不能用 `*` | 同源，不需要 CORS | 搜索结果、搜索索引、`.md` 的浏览器端抓取 |
| 第三方脚本 | 每个 host 单独配置 CSP/consent/analytics | 一套配置 | 少两套漂移 |
| Analytics 归属 | 三个 hostname；跨域要开 cross-domain measurement，站内跳转会被记成 referral | 一个 property、一个 session | 归因和漏斗简单 |
| Service Worker | scope 受 origin+path 限制；子域 SW 控制不了 apex | 可只控制 `/docs/` 子树 | 将来做离线文档时更干净 |
| Rate limit | 按 host/项目分别配；一个站点被 agent 打满不影响另一个 | 一个 origin 一个桶，文档抓取可能影响主站 | 可用路径规则给 `/docs/*` 单独限流 |

**结论**：子域名不是“隔离得更安全”，而是“什么都得显式跨源”。Agore 目前没有 auth，但主题/语言/搜索历史这些体验已经在三个站各自存在；子路径能直接共享。

### 1.4 交付

| 子维度 | 多子域名 | 多子路径 | 对 agore 的含义 |
| --- | --- | --- | --- |
| CDN 缓存键 | 默认 cache key 含 host；三个 host 三份缓存。自定义 host 维度是 Enterprise 功能 | 一个 host，共享 `_next` 静态资源；一次 purge | Cloudflare 文档明确 default cache key 含 host；见 §5 证据 |
| 构建 | 三次构建、三个 `out/`、三份依赖解析 | 一次构建（或一次产物组装） | 现在三站构建不是时间问题，是配置/版本漂移问题 |
| 回滚粒度 | 可以只回滚一个产品，但容易版本错配 | 一次原子回滚；一个产品坏会带着全部回滚 | 需要配合 pre-deploy 校验；静态站回滚成本低 |
| Preview | 三个 preview URL；跨产品绝对链接会指回生产；三个 `NEXT_PUBLIC_SITE_URL` | 一个 preview 覆盖全部；跨产品链接在 preview 内可点 | 现在 skill/eval 的绝对 canonical/OG 在 preview 里本来就指向生产 |
| 资源复用 | 三份 React/Fumadocs/字体/图标；用户从主站进文档要重新下载 | 一套 `_next`，跨产品导航命中缓存 | 文档站 JS 体积不小，合并有真实收益 |
| 缓存失效 | 三次 purge、三个部署 | 一次 | 发布流程简单 |

### 1.5 工程

| 子维度 | 多子域名 | 多子路径 | 对 agore 的含义 |
| --- | --- | --- | --- |
| 路由与 i18n 前缀 | 每个 app 自己 `[lang]`，互不影响 | 加一个 product 段：`/{lang}/docs/{product}/...`；`hideLocale: 'never'` 不变 | 这是主要改造面 |
| 静态导出 | 三个独立 `out/`，天然不冲突 | 需要合成一个 `out/`；`basePath` 会前缀整条路由，不能直接把三个 app 映到 `/{lang}/docs/{product}` | 见 §4.3 的三种做法与陷阱 |
| 相对链接 | skill 314 条相对链接，天然可移植 | eval 390 条 `/zh/docs/...` 绝对链接必须改写 | eval 是最大的一处机械工作 |
| 静态资源 | eval 的 `/docs/terminal/*.gif` 等与自己的文档路由同前缀，但独立域名不冲突 | 新站 `/docs` 是文档路由，eval 资源必须搬出 `/docs/` 命名空间 | 14 处引用 + `_redirects` 规则要一起改 |
| 共享组件 basePath | 三个 app 各自绝对路径，互不影响 | `next/image` 要手动拼前缀；MDX 组件里的绝对 `href`、`siteUrl` 要统一 helper | `createRelativeLink` 只解决相对链接 |
| 搜索 | 两份索引，各自 4.8MB/4.3MB raw | 需要合并或按产品分片；同源可直接 fetch | 合并后约 9MB raw，需验证 gzip 与首屏 |
| OG | 248 张，三套路由 | 一套路由，路径带 product | 机械合并 |
| 测试 | `check-links.mjs` 按 app 的 `out/` 检查 | 要按新前缀检查，并覆盖 301 旧链 | 可脚本化 |

### 1.6 治理

| 子维度 | 多子域名 | 多子路径 | 对 agore 的含义 |
| --- | --- | --- | --- |
| 团队边界 | 可把不同 Pages 项目/域名交给不同人 | 一个项目，靠代码目录/CODEOWNERS 分 | 现在已经是 monorepo、同一团队，子域名没有带来真实边界 |
| 权限 | Cloudflare 的 Pages 权限通常落在账号级，项目级细粒度有限 | 同左 | 子域名 ≠ 权限隔离；真要隔离得用独立账号 |
| 域名/证书 | 每个子域一个 CNAME + custom domain + 证书；通配符可覆盖 | 只需 apex；旧域保留通配符做 301 | Cloudflare 自动化程度高，但仍是三套状态 |
| DNS | 三条记录、三个 custom domain | 一条 apex + 旧域重定向 | 少两个故障点 |
| 品牌 | 可独立命名/独立 site name | umbrella brand | 见 §1.1 误区二 |
| 故障隔离 | 一个产品部署坏了不影响其他 | 一次部署影响全部 | 用 preview + 分阶段发布 + 快速回滚弥补 |

### 1.7 AI / LLM 消费

| 子维度 | 多子域名 | 多子路径 | 对 agore 的含义 |
| --- | --- | --- | --- |
| `llms.txt` 作用域 | 每个 host 一个根文件，各自覆盖整个 origin | 一个根文件 + 每个产品一个路径级文件 | 规范 v2 起路径级文件是合法的；见 §3 |
| agent 发现路径 | agent 要先知道 `skill.agore.dev` 存在；根站只能外链过去 | agent 从 `agore.dev/llms.txt` 一路向下，不需要知道第二个 host | 这是推荐子路径的第一理由 |
| 跨源抓取 | 每个 host 单独 CORS/缓存/限流；浏览器 agent 要每个 host 都允许 | 同源，无 CORS | 现状两个站的 `llms.txt` 都返回 `access-control-allow-origin: *`，所以今天能抓；但这是三份配置 |
| rate limit | 三个桶；文档抓取与主站隔离 | 一个桶；可用路径规则给 `/docs/*` 单独限流 | 两边都能做，路径更简单 |
| 单份聚合 vs 多份 | 根站只能做“索引 + 绝对 URL 外链”；全量语料要么跨源拼，要么各自一份 | 根索引 + 产品级全文 + 每页 `.md`，全部同源 | 见 §3.3 |
| 重复语料 | 同一文档两个 host 可达时，agent 不会替你 canonical，可能两份都抓 | 结构上只有一份 | 迁移必须 301，不能双服务 |

---

## 2. TanStack 为什么用同一域名下的路径，而不是子域名

### 2.1 一个站点、一个 Worker、一个 origin

`wrangler.jsonc` 的 Worker 名是 `tanstack-com`，`main: src/server.ts`，静态资源走 `assets` binding。二十多个库条目（其中十几个公开）、博客、商店、账号、Builder、Chat 都在**同一个 Worker、同一个 origin** 上。它不是“每个库一个站”，也不是“每个库一个 Pages 项目”。

关键架构选择是：**内容可以分散在各自的 GitHub 仓库，URL 表面必须集中。** 库的元数据集中在 `src/libraries/libraries.ts:967` 的 `libraries` 数组；文档正文在 `TanStack/query` 等仓库的 `docs/` 目录，运行时通过 GitHub + R2 读取。也就是说，“内容仓库分开”不等于“域名分开”。

### 2.2 URL 形态：library 和 version 是路由参数，不是 host

文档路由只有一个 catch-all：

```ts
// src/routes/_library/$libraryId/$version.docs.$.tsx:23
export const Route = createFileRoute('/_library/$libraryId/$version/docs/$')({
```

URL 是 `/{libraryId}/{version}/docs/{path}`，例如：

```text
https://tanstack.com/query/latest/docs/framework/react/overview
https://tanstack.com/router/v1/docs/framework/react/overview
```

`latest` 不是一份内容副本，而是 `src/libraries/index.tsx:56` 的 `getBranch()` 把 `latest` 映射到该库的 `latestBranch`（通常是 `main`）。旧版本页面还在时，canonical 指向 `/latest`：

```ts
// src/routes/_library/$libraryId/$version.docs.$.tsx:74
canonicalPathOverride: result.latestDocsPath
  ? appendPathToDocsHref({ docsPath: result.latestDocsPath, libraryId, version: 'latest' })
  : undefined,
```

这个 canonical 之所以能成立，是因为 `/query/v4/...` 和 `/query/latest/...` **在同一个 origin**。如果每个库是子域名，旧版本 canonical 就变成跨 host，信号更容易冲突。

新增一个库的代价也完全不同：

- 子路径：在 `libraries.ts` 加一条数据，加一个 `docs/config.json`，路由自动接住；
- 子域名：加 DNS、加证书、加 custom domain、加一个部署目标、加一套 sitemap/Search Console/llms 配置。

TanStack 有 20 个左右的库、每个库 3 个左右版本；如果按“每个库一个子域”做，就是 20+ 个 host。它显然选择了“一个 host + 路由参数”。

### 2.3 搜索依赖单一 origin

搜索是 Algolia 托管索引，但索引里的每条 hit 存的是**一个绝对 URL 空间**里的页面地址。前端在解析 hit 时，直接把相对地址解析到 `https://tanstack.com`：

```ts
// src/components/SearchShared.tsx:100
const url = new URL(hitUrl, 'https://tanstack.com')
```

搜索的默认过滤条件也是从**当前 pathname 的第一段**推断库：

```ts
// src/components/SearchShared.tsx:228-239
function getSearchFilterDefaults(pathname: string) {
  const [firstPathPart] = pathname.split('/').filter(Boolean)
  ...
}
```

如果一个库一个子域：

- 要么每个 host 一份索引（同一个文档被索引多次，跨库搜索结果无法在一个面板里合并）；
- 要么一个索引里混着多个 origin 的 URL，点击结果变成跨源整页跳转，搜索面板的客户端状态（query、refinement、键盘导航）丢失；
- `LibraryRefinement`（按库过滤）和 `FrameworkRefinement`（按框架过滤）都建立在“同一索引、同一 URL 空间”上。

TanStack 的搜索之所以能做成“一个 Cmd-K 搜所有库、按库/框架收窄”，前提就是所有库共享一个 origin。

### 2.4 交叉链接、导航、面包屑、上一页/下一页

导航栏的库入口直接拼路径：

```tsx
// src/components/Navbar.tsx:117
to={library.to ?? `/${library.id}/latest`}
```

文档布局里的库切换、面包屑（`Libraries > Library > Doc`）、上一页/下一页（把菜单拍平后取相邻项）全部是 TanStack Router 的站内导航。子路径下这些是客户端路由跳转；子域名下每个切换都是整页加载、重新初始化主题/搜索/滚动位置，并且会被 analytics 记成一次跨站 referral。

### 2.5 sitemap / robots / canonical 的单一 origin 假设

sitemap 从一个 `SITE_URL` 生成，条目是 `/{libraryId}/latest/docs/{slug}`：

```ts
// src/utils/sitemap.ts:82
path: `/${library.id}/latest/docs/${slug}`

// src/utils/sitemap.ts:96
export function getSiteOrigin() {
  return trimTrailingSlash(SITE_URL)
}
```

`SITE_URL` 就是 `https://tanstack.com`（`src/utils/site.ts:1`）。`robots.txt` 只有一个 `Sitemap:` 行。线上验证：

```text
$ curl -s https://tanstack.com/robots.txt
User-agent: *
Allow: /

Sitemap: https://tanstack.com/sitemap.xml
```

如果库在子域名，这套“一个 sitemap / 一个 robots / 一个 canonical 生成器”就要变成按 host 分发，或者每个 host 各跑一遍。

### 2.6 `llms.txt` 的分层：根级只做索引，每库一份索引，没有每库全文

这是本节最重要的实测结论，也修正了 `merge-plan.md` §1.7 里“每库一份全文”的说法。

**根级 `llms.txt` 只是索引**。`src/utils/llms.ts:80` 直接写明：

> This file routes agents to the smallest useful TanStack docs source. Fetch the linked product docs index first, then follow links from that page when you need deeper context. Root `/llms-full.txt` intentionally returns this same index because the complete TanStack docs corpus is too large for a useful root-level context file.

**根级 `/llms-full.txt` 和 `/llms.txt` 是同一份内容**。代码上 `src/routes/llms-full[.]txt.ts` 直接调用 `generateLlmsTxt()`；线上实测两者 md5 完全相同：

```text
$ curl -s https://tanstack.com/llms.txt | md5
e21277f6f1e74291b10ba626d88a10d8
$ curl -s https://tanstack.com/llms-full.txt | md5
e21277f6f1e74291b10ba626d88a10d8
```

**每个库有一份 `/{libraryId}/{version}/llms.txt`**（`src/routes/_library/$libraryId/$version.llms[.]txt.ts`），内容是该库所有文档页的 Markdown 索引，链接到每页的 `.md`。线上 `https://tanstack.com/query/latest/llms.txt` 是 **244,946 字节**的页面清单，不是全文。

同一份库索引还以 `/{libraryId}/{version}/docs/index.md` 提供（`src/routes/_library/$libraryId/$version.docs.index[.]md.ts` 调用同一个 `generateLibraryDocsIndexMarkdown`）。这样 agent 既可以从根 `llms.txt` 进入，也可以直接取 Markdown 索引；两种入口都落在同一个 origin，链接都是绝对 URL。

**没有每库的 `llms-full.txt`**。实测：

```text
$ curl -s -o /dev/null -w '%{http_code}\n' https://tanstack.com/query/latest/llms-full.txt
404
$ curl -s -o /dev/null -w '%{http_code}\n' https://tanstack.com/query/v4/llms-full.txt
404
```

所以 TanStack 的实际分层是：

```text
/llms.txt                        根索引（按库分组，每个库一行）
/llms-full.txt                   与根 llms.txt 相同（明确说明“语料太大，不放全量”）
/{lib}/{version}/llms.txt        该库的页面索引（每页 .md 链接）
/{lib}/{version}/docs/{path}.md  单页 Markdown
```

**依据**：根级全量会超出上下文窗口，且会把十几个库、多个版本的内容混在一起；agent 需要的是“先选库，再选页面”，不是一次吞下整个语料。这个分层对 agore 直接适用：根级只做索引，产品级做索引，单页 `.md` 按需取。

### 2.7 它确实用了子域名——但都是“另一种东西”

TanStack 不是教条地反对子域名。它用了，但用途都不是“一个文档产品”：

| 子域名 | 实测/代码 | 场景 |
| --- | --- | --- |
| `source.tanstack.com` | 200；`src/auth/oauth-resources.ts:2` 的 `SOURCE_RESOURCE = 'https://source.tanstack.com/mcp'`；`src/auth/oauth-session-hint.server.ts:4,26,28` 把 CORS 锁死在该 origin | TanStack Source 是一个独立产品，有自己的 OAuth/MCP 身份与会话提示；跨源访问被显式限制 |
| `media.tanstack.com` | `src/utils/optimizedImage.ts:69` 只允许站内路径或该 CDN | 静态媒体 CDN，不是内容站点 |
| `shop.tanstack.com` | 200；HTML 中有 78 处 `Shopify`；主站 `/shop` 也存在 | 电商跑在 Shopify 这类另一个平台上，只能子域名 |
| `chat.tanstack.com` | 仓库文档写明 `chat.tanstack.com` → `tanstack.com/chat`；`docs/tanchat-consolidation.md:7,44,1336` 说 alias handler 已实现、DNS 仍 held；2026-12-08 本机 DNS 不解析 | **反向证据**：一个原本独立的应用正在被收回为路径 `/chat`，为了复用主站身份、会话与部署 |
| `learn.tanstack.com` | 2026-12-08 返回 525（TLS 失败）；主站 `/learn` 200 | 旧子域残留；主站路径才是实际入口 |

结论：TanStack 的规则不是“禁止子域名”，而是：

- **文档/内容产品** → 同一 origin 的路径；
- **独立身份/安全边界**（Source 的 OAuth/MCP）→ 子域名；
- **另一个平台**（Shopify）→ 子域名；
- **能收回的应用**（Chat）→ 尽量收回路径。

### 2.8 证据索引（TanStack）

| 结论 | 证据 |
| --- | --- |
| 单一 Worker/站点 | `wrangler.jsonc` 的 `name: tanstack-com`、`main: src/server.ts` |
| 库是数据不是 host | `src/libraries/libraries.ts:967`；`src/libraries/index.tsx:56` |
| 文档路由是参数化的 | `src/routes/_library/$libraryId/$version.docs.$.tsx:23` |
| 旧版本 canonical 到 `/latest` | 同文件 `:74`；线上 `/query/v4/...` 的 canonical 指向 `/query/latest/...` |
| 搜索绑定一个 origin | `src/components/SearchShared.tsx:100`、`:228-239` |
| 导航是站内路径 | `src/components/Navbar.tsx:117` |
| sitemap 单 origin | `src/utils/sitemap.ts:82,96`；`src/utils/site.ts:1` |
| 根 llms 只做索引 | `src/utils/llms.ts:80`；线上 md5 相同 |
| 每库 llms 是索引 | 线上 244,946 字节；每页 `.md` 200 |
| 没有每库全文 | 线上 `/query/latest/llms-full.txt` 404 |
| 子域名用于独立产品/平台 | `source.tanstack.com`、`shop.tanstack.com`、`media.tanstack.com` |
| Chat 从子域收回路径 | `docs/tanchat-consolidation.md:7,1336` |

---

## 3. `llms.txt` 的作用域分析

### 3.1 规范事实：根是“发现约定”，不是唯一位置

`llmstxt.org` 当前版本是 **v2.1（2026-11）**。原文：

> The file can be placed at the site root, or at any path within it, covering the pages under that path.

> The `llms.txt` file spec is for files named `llms.txt`, at the root path `/llms.txt` of a website or at any subpath (e.g. `/docs/llms.txt`). A file covers the URLs under its path, and where more than one file applies, agents should use the most specific one.

> `rel="describedby"` points to the `llms.txt` file that covers it. (An `llms.txt` file describes all pages under its path, so `/docs/llms.txt` covers everything in `/docs/`.)

Changes 页面把版本差异说得很清楚：

> v1 permitted llms.txt files in subpaths without saying what that meant. v2 defines it: a file covers the pages under its path, and the most specific file applies. This is also what lets a site that only controls a path, such as a GitHub Pages project site, participate fully.

> v2.1 allows relative URLs in file lists alongside an optional standalone `Base URL: https://.../` line.

所以准确的说法是：

- **根 `/llms.txt` 是 agent 的默认发现路径**（约定、目录、工具都先试它）；
- **子路径 `llms.txt` 是合法的、语义明确的**（v2 起），覆盖该路径；
- **多个文件适用时，用最具体的那个**；
- **必须让 agent 找得到**：要么根文件链接过去，要么在页面/响应头加 `rel="describedby"`。

这直接决定了子域名 vs 子路径的差异：子域名是“另一个 origin 的根文件”，子路径是“同一个 origin 内的作用域文件”。

### 3.2 三种形态的实际差异

以 agore 为例：

**a) 一个聚合 `agore.dev/llms.txt`，文档仍在子域名**

```markdown
# Agore

> Agore is an ecosystem for agent skills and evaluation.

## Products

- [Agore Skill](https://skill.agore.dev/llms.txt): ...
- [Agore Eval](https://eval.agore.dev/llms.txt): ...
```

- 优点：agent 只需知道 `agore.dev`；一个入口。
- 缺点：所有链接必须是绝对 URL（跨源）；根文件必须知道并维护另外两个 host；`llms-full.txt` 无法真正聚合（要么跨源拼、要么放弃）；三个 host 的缓存/限流/CORS 仍是三套。
- 适用：**暂时不能迁移 URL** 时的过渡方案，或“主站是门户、产品确实独立”的长期形态。

**b) 每站一份 `skill.agore.dev/llms.txt`、`eval.agore.dev/llms.txt`，根站没有**

- 优点：每个文件是它自己 origin 的完整根，语义最直接；每个产品可以独立维护。
- 缺点：agent 从 `agore.dev` 出发找不到它们；三个发现入口；三份语料可能重复；根域没有“总索引”。
- 适用：产品完全独立、各自有品牌/团队，主站不承担门户职责。

**c) 根索引 + 每产品作用域文件 + 每页 `.md`（推荐）**

```text
/llms.txt                                  根索引：产品、语言、约定、链接
/zh/llms.txt                               中文索引（v2 路径作用域）
/en/docs/skill/llms.txt                    skill 产品索引
/en/docs/skill/llms-full.txt               skill 产品全文（按需）
/en/docs/skill/user/llms-full.txt          更细的 section 全文
/en/docs/skill/.../page.md                 单页 Markdown
/en/docs/eval/...                          同上
```

- 优点：一个发现入口；每个产品的作用域清晰；agent 可以“先索引、再全文、再单页”逐层取；全部同源，无 CORS/绝对 URL 负担；`/zh/llms.txt` 天然覆盖中文子树。
- 缺点：需要自己写聚合器（Fumadocs 的 `llms()` 默认是“一个 source 一个根文件”，两个 source 会抢 `/llms.txt`）；根索引要随产品/语言更新。
- 适用：**agore 的目标形态**。

TanStack 实际是 c) 的变体：根索引 + 每库索引 + 单页 `.md`，但**没有每库全文**；根 `/llms-full.txt` 故意等于根索引。它的取舍是“全文太大，不如让 agent 按页取”。

### 3.3 内容重复与 canonical

**搜索引擎**：Google 的 canonical 强度排序是 `301` > `rel=canonical` > sitemap（`https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls`）。跨 host 的 canonical 是 hint，不是事实；如果两个 host 都 200、内容相同、canonical 指向其中一个，Google 通常能收敛，但需要时间，且冲突信号（hreflang、内链、sitemap）会拖慢。

**AI agent**：`llms.txt` 的读者**不会替你解析 canonical**。它们按文件里的链接抓取；如果根索引同时列了 `skill.agore.dev/en/docs/x` 和 `agore.dev/en/docs/skill/x`，agent 可能两份都抓，浪费 token，产生重复/冲突引用；如果两份内容有细微版本差，回答会不稳定。

所以规则是：

1. **一篇文档只有一个规范 URL。** 迁移后旧 host 一律 `301`，不要长期双服务。
2. **根 `llms.txt` 只链接规范 URL。** 不要为了“兼容”把新旧都列上。
3. **过渡期如果必须双服务**：旧 host 加 `rel=canonical` 指向新 URL，并加 `X-Robots-Tag: noindex`；但最终仍要 301。不要把 canonical 当作长期方案。
4. **hreflang 必须指向规范 host**：en/zh 互指，`x-default` 指向 en；如果旧 host 还 200，不要在旧 host 上发一套指向自己的 hreflang。
5. **sitemap 只收规范 URL**；旧 host 不提交 sitemap。
6. **`llms-full.txt` 不要在多处重复同一批页面**：根级不放全量，产品级放一次，section 级按需；否则 agent 可能把同一篇文档抓三遍。

### 3.4 语言维度：比 origin 更容易被忽略的作用域

这是实测发现的、现有三站已经存在的问题：Fumadocs 的 `llms()` 默认把**所有语言**的页面放进同一个文件。

- `https://skill.agore.dev/llms.txt`：21,484 字节，**66 个 `/en/` 链接 + 66 个 `/zh/` 链接**，同一篇文档的中英文各列一次；
- `https://skill.agore.dev/llms-full.txt`：506,590 字节，en/zh 混在一起；
- `https://eval.agore.dev/llms.txt`：9,265 字节，**59 个 `/zh/` + 1 个 `/en/`**；
- `https://eval.agore.dev/llms-full.txt`：407,872 字节，基本是中文。

后果：

- agent 拿到的索引是双语的，token 翻倍，且没有明确“该用哪种语言”；
- 同一篇文档的两个语言版本看起来像两篇不同文档，容易重复引用；
- 根级聚合如果直接合并两个产品，会变成“2 产品 × 2 语言”的混合索引。

规范没有规定 llms.txt 必须单语言，但 v2 的路径作用域给了干净的解法：

```text
/llms.txt         默认语言（en）索引
/zh/llms.txt      中文索引（覆盖 /zh/ 子树）
```

或者用 Fumadocs 的 `filter` 只保留默认语言，再单独生成中文文件。**无论选哪种，都不要把一个双语混排的文件当作“一个产品的 llms.txt”。**

### 3.5 判定规则：什么时候子路径，什么时候必须子域名

| 条件 | 选子路径 | 选子域名 |
| --- | --- | --- |
| 同一个 umbrella brand，产品名是“品牌 + 产品” | ✅ | |
| 共享导航、搜索、主题、语言偏好、登录态 | ✅ | |
| 文档是同一套技术栈、同一套设计系统、同一套发布流程 | ✅ | |
| 早期项目，外链还少，需要集中发现与索引 | ✅ | |
| 需要给某个产品独立的 SERP site name / 独立品牌 | | ✅（Google 不支持子目录 site name） |
| 产品有自己的登录、Cookie/安全边界、支付/用户数据 | | ✅ |
| 产品跑在另一个平台/运行时（Shopify、独立 SSR 应用） | | ✅ |
| 独立团队、独立 Cloudflare 账号、独立法律实体/合规边界 | | ✅ |
| 需要故障隔离，一个产品挂了不能影响主站 | | ✅ |
| 只是“URL 看起来更干净”或“不想改路由” | ✅（别用子域名当借口） | |

补充：

- **“必须子域名”的典型**：电商（Shopify）、独立账号体系、独立 MCP/OAuth 端点（TanStack Source）、需要独立 site name 的成熟产品。
- **“适合子路径”的典型**：同一产品的多版本文档、多个库的文档、营销站 + 文档 + 博客（TanStack、Next.js、Fumadocs 自己）。
- **规范明确支持只控制一个路径的站点**（GitHub Pages project site）发布自己的 `llms.txt`；这正是路径作用域存在的意义。

---

## 4. 给 agore.dev 的建议

### 4.1 结论：迁到子路径

**理由按维度展开：**

**SEO**

- 一个 host、一个 sitemap、一套 canonical/hreflang，出错面从三套减到一套。当前实测：
  - `https://skill.agore.dev/sitemap.xml` → **404**
  - `https://eval.agore.dev/sitemap.xml` → **404**
  - `https://eval.agore.dev/zh/docs/...` 的 HTML **没有 canonical、没有 hreflang**（源码 `apps/eval/app/[lang]/docs/[[...slug]]/page.tsx:55` 的 `generateMetadata` 只返回 title/description/OG）；
  - `skill.agore.dev/robots.txt` 和 `eval.agore.dev/robots.txt` 返回 200，但正文只有 Cloudflare 注入的 content-signals 注释，没有 `User-Agent` / `Sitemap` 指令。
- 这些不是“某个站忘了”，而是三套实现必然的漂移。合并后一个 `app/sitemap.ts`、一个 `generateMetadata`、一个 `robots.ts` 就能覆盖全部。
- 代价是失去“Agore Skill”独立 site name；当前产品不是独立品牌，可以接受。

**运行时**

- 主题（`next-themes` 用 localStorage）、语言偏好、文档宽度（TanStack 的 `docsFullWidth` 同类）、搜索历史、关闭过的提示，现在跨子域都会重置；localStorage 严格按 origin 隔离（MDN），没有便宜的跨子域共享方式。子路径直接共享。
- 现在没有 auth；将来如果加账号，子域名需要 `Domain=.agore.dev` 或独立登录，子路径更简单。

**交付**

- 一个 Pages 项目、一个产物、一次 purge、一个 preview；Cloudflare 默认 cache key 含 host，三个 host 不会共享缓存条目（§5 证据）。
- 三份 React/Fumadocs 运行时合并成一份，主站进文档不再重新下载。
- 回滚从“三个项目各自回滚、可能版本错配”变成“一个 artifact 原子回滚”；代价是爆炸半径变大，用 preview + 分阶段发布弥补。

**工程**

- skill 的 314 条相对链接几乎零成本；eval 的 390 条绝对链接是主要机械工作。
- eval 的 14 处 `/docs/...` 资源引用必须搬出 `/docs/` 命名空间，否则和新文档路由冲突；`apps/eval/public/_redirects` 里 `/docs/*` 的规则也要一起重写。
- 共享组件、i18n、Fumadocs 版本已经在 monorepo 里统一；合并的主要工作是路由和 source，不是设计系统。

**治理**

- 已经是 monorepo、同一团队；子域名没有带来真实的权限/团队边界（Cloudflare Pages 权限通常在账号级）。少两个 custom domain、两条 DNS、两套证书状态。

**AI/LLM**

- 根 `agore.dev/llms.txt` 是唯一发现入口；agent 不需要知道第二个 host。
- 一个 origin 一个 rate limit 桶；可用路径规则给 `/docs/*` 单独限流，保护主站。
- 一个根索引 + 产品级索引 + 单页 `.md`，全部同源；没有跨源绝对 URL、没有三套 CORS。
- 现状 `https://agore.dev/llms.txt` 是 **404**；即使不迁移，这也是必须补的洞。

**一个必须说明的反向成本**：子路径不能给 `Agore Skill` / `Agore Eval` 独立的 Google site name。若未来产品需要独立品牌认知，见 §4.7；届时把那个产品迁到子域名，文档可以跟着走，也可以留在路径上（用 canonical/301 保持唯一）。

### 4.2 目标 URL 映射

| 旧 URL | 新 URL |
| --- | --- |
| `https://skill.agore.dev/en/docs/user/x` | `https://agore.dev/en/docs/skill/user/x` |
| `https://skill.agore.dev/zh/docs/user/x` | `https://agore.dev/zh/docs/skill/user/x` |
| `https://skill.agore.dev/en` | `https://agore.dev/en/skill` |
| `https://skill.agore.dev/zh` | `https://agore.dev/zh/skill` |
| `https://skill.agore.dev/` | `https://agore.dev/en/skill` |
| `https://eval.agore.dev/zh/docs/user/x` | `https://agore.dev/zh/docs/eval/user/x` |
| `https://eval.agore.dev/en/docs/user/x` | `https://agore.dev/en/docs/eval/user/x` |
| `https://eval.agore.dev/zh` | `https://agore.dev/zh/eval` |
| `https://eval.agore.dev/en` | `https://agore.dev/en/eval` |
| `https://eval.agore.dev/` | `https://agore.dev/en/eval` |
| `https://skill.agore.dev/og/docs/{lang}/.../image.png` | `https://agore.dev/og/docs/{lang}/skill/.../image.png` |
| `https://eval.agore.dev/og/docs/{lang}/.../image.png` | `https://agore.dev/og/docs/{lang}/eval/.../image.png` |
| `https://skill.agore.dev/en/docs/x.md` | `https://agore.dev/en/docs/skill/x.md` |
| `https://eval.agore.dev/llms.mdx/docs/{lang}/.../content.md` | 统一成 `https://agore.dev/{lang}/docs/eval/.../page.md`（或保留旧路径但 301） |
| `https://agore.dev/{lang}`、`/{lang}/projects`、`/{lang}/blog/...` | **不变** |

原则：

- 保留 `[lang]` 前缀，`hideLocale: 'never'` 不变；不要引入“默认语言无前缀”的第二种形态。
- 产品段放在 `docs` 之后：`/{lang}/docs/{product}/...`；落地页放在 `/{lang}/{product}`。
- 旧 host 的**所有页面路径**都 301 到新 host 的对应路径；不要只 301 首页。
- 旧 host 上的静态资源（skill 的 `/demos/*`、eval 的 `/docs/terminal/*` 与 `/docs/diagrams/*`）不要被页面 301 规则误伤；见 §4.4 的说明。最稳妥的做法是**不要写 `/*` 兜底**，只枚举页面命名空间。

### 4.3 部署形态：一个 origin，三种做法

**A（推荐）：一个可部署 app，一次构建**

`apps/www`（或 `apps/skill`，取决于你想保留哪套 docs shell）成为唯一 deployable：

```text
apps/www/
  app/[lang]/...                         主站/博客/落地页
  app/[lang]/docs/skill/[[...slug]]/...  skill 文档路由
  app/[lang]/docs/eval/[[...slug]]/...   eval 文档路由
  app/llms.txt/route.ts                  根索引（读两个 source）
  app/llms-full.txt/route.ts             根摘要/索引
  app/sitemap.ts                         全部 263 个 URL
  app/robots.ts                          一个 Sitemap 行
  app/api/search/route.ts                一份索引（或按 product 分片）
  content/skill/{en,zh}/...
  content/eval/{zh,en}/...
  lib/source.skill.ts
  lib/source.eval.ts
```

- 两个 `defineDocs` 各自有 `dir` 和 i18n（skill 默认 en；eval 默认 zh + `fallbackLanguage: 'zh'`），互不影响。
- 一个 `_next`，一份共享运行时；一个 `out/`。
- 根 `llms.txt` 需要一个**聚合生成器**：分别读两个 source，按产品/语言分组输出索引；不能直接让两个 `llms()` 都写 `/llms.txt`。
- 旧的两个 app 可以保留为内容/组件源，或直接删除；`packages/{ui,brand,docs}` 不动。

**B（可接受的过渡，但需要 spike）：三次构建、一个产物**

- 三个 app 各自 `output: 'export'`，构建后把三个 `out/` 合成一个。
- 陷阱一：Next 的 `basePath` 会前缀**整条路由**。`basePath: '/docs/skill'` + 路由 `/[lang]/docs/[...]` 得到的是 `/docs/skill/en/docs/...`，不是 `/en/docs/skill/...`。要得到目标 URL，必须把路由本身改成 `/[lang]/docs/skill/[...]`，不能只靠 `basePath`。
- 陷阱二：三个 `out/_next` 会撞命名空间；需要 `assetPrefix` + 目录改名，或验证内容哈希不冲突。`assetPrefix` 在 `output: 'export'` 下与 CSS/字体/chunk 加载的组合**未在本仓库验证**，必须先做 spike。
- 陷阱三：三个 app 都有 `/{lang}` 落地页，合并后 `/en` 会冲突；落地页必须先改成 `/{lang}/skill`、`/{lang}/eval`。
- 结论：B 能保留 app 边界，但需要一次真实的构建 spike 证明资源不冲突；不作为默认方案。

**C（不推荐）：边缘代理**

- Cloudflare Pages 的 `_redirects` **不支持按 host 匹配，也不能代理外部域名**（只支持站内相对路径）；要实现 `agore.dev/docs/skill/*` → `skill.agore.dev` 的透明代理，必须上 Pages Functions 或 Worker。
- 这等于给纯静态站点加一层运行时，缓存、CORS、`_next` 资源路径、内部绝对链接都要额外处理；收益只是“URL 看起来合并了”，不如 A/B。

**旧 host 的处理**

- 迁移后旧 host 只做 301。两个选择：
  1. 保留两个 Pages 项目，部署一个只有 `public/_redirects` 的 redirect-only 产物；
  2. 用 Cloudflare Bulk Redirects（账号级）在 zone 层做，不再保留 Pages 项目。
- `_redirects` 上限 2,100 条（2,000 静态 + 100 动态），我们只需要十来条，远低于上限。
- `_redirects` 不能按 host 匹配；但每个旧 host 是独立项目，所以各自的 `_redirects` 只作用于自己的 host，这是可行的。
- **无斜杠的 docs 根和 `.md` 要单独写规则**：`/en/docs/*` 不会匹配 `/en/docs.md`，也不会匹配 `/en/docs`（没有尾斜杠）。至少补上 `/en/docs`、`/zh/docs`、`/en/docs.md`、`/zh/docs.md` 四条；eval 同理。这类边角路径正是切换后 404 的主要来源。

### 4.4 迁移路径（按顺序）

**阶段 0：基线与前置条件**

1. 抓一份 263 个 URL 的基线：状态码、canonical、hreflang、title、`llms.txt` 链接。
2. **删除 `apps/www/public/_redirects` 里的 `/docs` 与 `/docs/*` 308 规则**。线上验证：
   ```bash
   $ curl -s -o /dev/null -D- https://agore.dev/docs | grep -iE '^HTTP|location'
   HTTP/2 308
   location: /en/projects
   ```
   不删这两条，新的 `/docs/skill` 会被 308 走。
3. 保留 `*.agore.dev` 通配符证书/解析，直到旧 host 的 301 观察期结束。

**阶段 1：合并 app（最大工作量）**

1. 选定唯一的 deployable app；把另一个 docs app 的路由、layout、MDX 组件、source 配置迁入。
2. 两个 source 的 `docsRoute` 分别设为 `/docs/skill`、`/docs/eval`；路由目录同步改成 `/[lang]/docs/{product}/...`。
3. eval 的 390 条 `](/zh/docs` / `](/en/docs` 绝对链接改成带 `/docs/eval/` 前缀，或改成相对链接；skill 的 314 条相对链接不用动。
4. eval 的 14 处 `/docs/...` 静态资源引用搬到非 `/docs` 命名空间（例如 `/assets/eval/docs/...`），并同步 `public/` 目录；删除/重写 `apps/eval/public/_redirects` 里 `/docs/*` 的规则，避免和新文档路由互相遮蔽。
5. 统一 OG 路由：`/og/docs/{lang}/{product}/...`；统一 `siteUrl`/`metadataBase`。
6. 统一搜索：一份索引（带 product facet）或两个同源分片；验证 gzip 后体积与首屏。
7. 统一 sitemap/robots/llms：一个 `sitemap.ts`、一个 `robots.ts`、一个根 `llms.txt` 聚合器、每个产品一个 `llms-full`（按语言/ section 切）。
8. 扩展 `scripts/check-links.mjs`：按新前缀检查，并覆盖旧 host 的 301 映射。

**阶段 2：构建与验证**

1. 在 `<hash>.agore-dev.pages.dev` 上完整验证：263 个 URL、248 张 OG、一个搜索索引、一个 `llms.txt`、sitemap 无旧 host。
2. 逐页对比新旧标题/正文/代码块；检查 eval 的资源、Mermaid、`Terminal`、`ImageZoom`。
3. 跑 `pnpm -r build`、`node scripts/check-links.mjs`；检查 `_redirects` 没有遮蔽静态资源。
4. 检查所有新页面的 canonical 是绝对 URL、hreflang en/zh/x-default 互指、`<html lang>` 正确。

**阶段 3：切换与 301**

1. 部署新产物到 `agore.dev` 的 Pages 项目。
2. 在旧 host 部署 redirect-only 产物（或开 Bulk Redirects）：

   ```text
   # skill.agore.dev/_redirects
   # 静态页面先写，动态规则后写；不要用 /* 兜底，否则 /demos/* 资源会被一起 301。
   /en         https://agore.dev/en/skill              301
   /zh         https://agore.dev/zh/skill              301
   /           https://agore.dev/en/skill              301
   /en/docs/*  https://agore.dev/en/docs/skill/:splat  301
   /zh/docs/*  https://agore.dev/zh/docs/skill/:splat  301
   ```

   ```text
   # eval.agore.dev/_redirects
   # 只枚举页面命名空间；不要用 /docs/* 或 /* 兜底，否则 /docs/terminal/*.gif
   # 与 /docs/diagrams/*.svg 会被 301 走（现有 _redirects 的注释已经踩过这个坑）。
   /zh                      https://agore.dev/zh/eval                          301
   /en                      https://agore.dev/en/eval                           301
   /                        https://agore.dev/en/eval                           301
   /zh/docs/user/*          https://agore.dev/zh/docs/eval/user/:splat          301
   /zh/docs/contributor/*   https://agore.dev/zh/docs/eval/contributor/:splat   301
   /en/docs/user/*          https://agore.dev/en/docs/eval/user/:splat          301
   /en/docs/contributor/*   https://agore.dev/en/docs/eval/contributor/:splat   301
   /docs/user/*             https://agore.dev/zh/docs/eval/user/:splat          301
   /docs/contributor/*      https://agore.dev/zh/docs/eval/contributor/:splat   301
   ```

   **为什么不写 `/*` 兜底**：Cloudflare 的 `_redirects` 会先于静态资源匹配，且“redirects are always followed, regardless of whether or not an asset matches the incoming request”。一个 `/* → /en/eval` 会把旧站仍在引用的 `/demos/help.gif`、`/docs/terminal/*.gif` 也重定向到页面，导致资源 404。枚举页面命名空间虽然多几行，但不会误伤资源；未列出的旧路径返回 404，比错误 301 更容易在日志里发现。
3. 观察旧 host 的 301：不能有链式 301、不能 301 到 404；用 `curl -L` 和日志抽查。

**阶段 4：搜索与 llms**

1. 新 sitemap 提交到 Search Console；Domain property 覆盖 `agore.dev` 及子域；需要分账时为 `/docs/skill/`、`/docs/eval/` 建 URL-prefix property。
2. 根 `llms.txt` 只列规范 URL；产品级 `llms.txt` / `llms-full.txt` 按语言与 section 切；每个 HTML/`.md` 响应加 `Link: </llms.txt>; rel="describedby"`，单页加 `Link: </.../page.md>; rel="alternate"; type="text/markdown"`（静态站用 `_headers` 配）。
3. 验证：

   ```bash
   curl -s https://agore.dev/llms.txt | head
   curl -s https://agore.dev/llms-full.txt | wc -c
   curl -sI https://agore.dev/en/docs/skill/.../page.md
   ```
4. 用 `curl -H 'Origin: https://example.com'` 检查 `llms.txt` / `.md` 的 CORS（浏览器 agent）；当前两站是 `access-control-allow-origin: *`，新站保持一致或按需收紧。

**阶段 5：收尾**

1. 更新 `apps/www/lib/projects.ts`、i18n 文案、footer 链接、GitHub README、npm 包描述里的旧 URL；301 保证旧链接仍可用。
2. 旧 host 的 301 至少保留一年（或直到 Search Console 显示旧 URL 流量归零）。
3. 删除旧 Pages 项目的 custom domain 之前，确认 301 已经生效；删除后旧 host 不应该解析到新站（否则又变成双 host 200）。
4. 观察 404：旧站内链、外链、书签、缓存的 HTML 都可能命中未映射路径。

### 4.5 `llms.txt` 的目标结构（agore）

```text
/llms.txt
  标题 + 摘要 + 约定（“先读产品索引，再按页取 .md”）
  Products: skill / eval（每个一行，链到产品索引）
  Languages: en / zh（链到 /zh/llms.txt）
  不列 248 篇文档，不放大段正文

/zh/llms.txt
  中文索引（v2 路径作用域覆盖 /zh/ 子树）

/en/docs/skill/llms.txt
  skill 产品索引（按 Get Started / Guides / Reference / Explanation 分组）

/en/docs/skill/llms-full.txt
  skill 全文（按语言；如体积大，按 section 再切）

/en/docs/skill/user/llms-full.txt
/en/docs/skill/contributor/llms-full.txt
  现有 Fumadocs 已经会生成这种 section full（线上 106,754 / 138,107 字节）

/en/docs/skill/.../page.md
  单页 Markdown

/en/docs/eval/... 同上
```

实测体积参考：

- skill `llms.txt` 21,484 B（双语混排）；`llms-full.txt` 506,590 B；
- eval `llms.txt` 9,265 B；`llms-full.txt` 407,872 B；
- 两站全文合计约 914 KB，双语；单语言约一半。

所以：

- **根级不要放全量**（和 TanStack 的理由一致：语料太大，混产品/语言）；
- **产品级全文可以放**，但优先按语言和 section 切；
- **每页 `.md` 是最终粒度**，agent 按需取。

### 4.6 回滚

- 新 Pages 项目保留部署历史，回滚 = 提升上一个 deployment；静态站没有数据库迁移，回滚成本低。
- 旧 host 的 redirect-only 产物也要保留上一个版本；回滚时先撤 301，再恢复旧产物。
- 切换前在 `*.pages.dev` 上完成全部验证；不要用生产 host 做 first deploy。
- 过渡期不要长期双 200；如果必须，旧 host canonical + `X-Robots-Tag: noindex`，并在观察期结束后 301。

### 4.7 什么条件下重新考虑子域名

不是“永远不”。出现以下任一条件，就为**那个产品**重新评估：

1. **独立品牌/独立 site name**：用户开始按产品名搜索（“Agore Eval”），且希望 SERP 显示独立站点名；Google 不支持子目录 site name，只能子域名。
2. **独立登录/账号/支付/用户数据**：需要独立 Cookie 边界、独立安全域、独立合规边界。
3. **不同平台/运行时**：例如电商上 Shopify（TanStack 的 `shop.tanstack.com`），或产品需要 SSR/边缘运行时而不是静态导出。
4. **独立团队/账号/法律实体**：需要独立 Cloudflare 账号、独立发布权限、独立故障域。
5. **故障隔离是硬要求**：一个产品的事故不能影响主站/其他产品。
6. **构建/语料规模**：单次构建超过可接受时间（例如 >10 分钟）或单产物过大；这时优先拆构建/产物，不一定要拆域名。

迁移方向反过来时，playbook 一样：新 host 301 旧路径、canonical 指向新 host、sitemap/llms 只列新 host、Search Console 建 subdomain property；越早做越便宜。

### 4.8 与 monorepo、Cloudflare Pages 现状的关系

- **monorepo 不变**：`apps/*`、`packages/{ui,brand,docs}`、`pnpm-workspace.yaml`、catalog 版本都保留。域名是 URL/部署决策，不是仓库形态决策。
- **部署形态变**：从“三个 Pages 项目、三个域名、三次构建”变成“一个生产项目（`agore.dev`）+ 两个 redirect-only 项目（或 Bulk Redirects）”。这是本文对 `monorepo-plan.md` §2.4/§6 的修正。
- **可以保留 app 边界**：`apps/skill`、`apps/eval` 可以作为内容/组件源存在；但最终只有一个 deployable。若想保留三次构建，走 §4.3 的 B，并先做 spike。
- **与暂停的 submodule 修复的关系**：内容同步（`scripts/docs-sync.mjs`）和域名迁移是两件事。建议顺序：
  1. 先修好内容同步（一个目标目录，或两个目标目录）；
  2. 再合并路由/产物；
  3. 最后切 301/DNS。
  不要在同一次变更里同时改“内容来源”和“URL”，否则 404 很难归因。
- **不动的部分**：`agore.dev` 主站/博客 URL、产品仓库、`packages/*` 的共享组件、现有 i18n 的 `hideLocale: 'never'`。

---

## 5. 证据与实测记录

### 5.1 TanStack 线上

| 检查 | 结果 |
| --- | --- |
| `GET https://tanstack.com/llms.txt` | 200，`text/plain`，`Cloudflare-CDN-Cache-Control: public, max-age=86400` |
| `GET https://tanstack.com/llms-full.txt` | 200；md5 与 `/llms.txt` 相同：`e21277f6f1e74291b10ba626d88a10d8` |
| `GET https://tanstack.com/query/latest/llms.txt` | 200，244,946 B；是页面索引，每页 `.md` |
| `GET https://tanstack.com/query/latest/llms-full.txt` | 404 |
| `GET https://tanstack.com/query/v4/llms-full.txt` | 404 |
| `GET https://tanstack.com/query/latest/docs/framework/react/overview` | canonical `https://tanstack.com/query/latest/docs/framework/react/overview` |
| `GET https://tanstack.com/query/v4/docs/framework/react/overview` | canonical 指向 `/query/latest/...` |
| `GET https://tanstack.com/robots.txt` | 一个 `Sitemap: https://tanstack.com/sitemap.xml` |
| `GET https://tanstack.com/sitemap.xml` | 全部 `<loc>` 都在 `tanstack.com` |
| `GET https://shop.tanstack.com/` | 200；HTML 78 处 `Shopify`；主站 `/shop` 也是 200 |
| `GET https://source.tanstack.com/` | 200；OAuth/MCP 资源 |
| `GET https://chat.tanstack.com/` | 本机 DNS 不解析；仓库文档说 alias handler 已实现、DNS held |
| `GET https://learn.tanstack.com/` | 525；主站 `/learn` 200 |

### 5.2 agore 线上

| 检查 | 结果 |
| --- | --- |
| `GET https://agore.dev/llms.txt` | **404** |
| `GET https://skill.agore.dev/llms.txt` | 200，21,484 B；66 个 `/en/` + 66 个 `/zh/` |
| `GET https://skill.agore.dev/llms-full.txt` | 200，506,590 B |
| `GET https://eval.agore.dev/llms.txt` | 200，9,265 B；59 个 `/zh/` + 1 个 `/en/` |
| `GET https://eval.agore.dev/llms-full.txt` | 200，407,872 B |
| `GET https://skill.agore.dev/en/docs/contributor/llms-full.txt` | 200，106,754 B |
| `GET https://skill.agore.dev/en/docs/user/llms-full.txt` | 200，138,107 B |
| `GET https://skill.agore.dev/en/docs/contributor/llms.txt` | 404（Fumadocs 只生成 section full，不生成 section index） |
| `GET https://eval.agore.dev/zh/docs/user/llms-full.txt` | 404 |
| `GET https://skill.agore.dev/en/docs/user/tutorials/first-skill.md` | 200，`text/markdown`，10,740 B |
| `GET https://eval.agore.dev/llms.mdx/docs/zh/user/tutorials/first-eval/content.md` | 200，`text/markdown`，3,558 B |
| `GET https://skill.agore.dev/sitemap.xml` | 404 |
| `GET https://eval.agore.dev/sitemap.xml` | 404 |
| `GET https://skill.agore.dev/robots.txt` | 200；只有 Cloudflare content-signals 注释，无 Sitemap |
| `GET https://eval.agore.dev/robots.txt` | 同上 |
| `GET https://skill.agore.dev/en/docs/user/tutorials/first-skill` | canonical + en/zh/x-default hreflang |
| `GET https://eval.agore.dev/zh/docs/user/tutorials/first-eval` | **无 canonical、无 hreflang** |
| `GET https://skill.agore.dev/api/search` | 4,807,303 B raw |
| `GET https://eval.agore.dev/api/search.json` | 4,286,825 B raw |
| `GET https://agore.dev/docs` | 308 → `/en/projects`（迁移前必须删除） |
| `GET https://agore.dev/_redirects` | 404（合理；`_redirects` 不作为静态文件服务） |

### 5.3 仓库内证据

| 结论 | 位置 |
| --- | --- |
| 三站都是静态导出 | `apps/{www,skill,eval}/next.config.mjs` 的 `output: 'export'` |
| skill 的 llms 用 Fumadocs | `apps/skill/lib/source.ts:29` |
| eval 的 llms 用 Fumadocs | `apps/eval/lib/source.ts:28` |
| skill 的 canonical/hreflang | `apps/skill/app/[lang]/docs/[[...slug]]/page.tsx:74-98` |
| eval 的 metadata 只有 title/description/OG | `apps/eval/app/[lang]/docs/[[...slug]]/page.tsx:55-75` |
| eval 的 markdown 路由 | `apps/eval/lib/shared.ts:8`；`apps/eval/app/llms.mdx/docs/[[...slug]]/route.ts` |
| skill 的 markdown 路由 | `apps/skill/app/llms.mdx/[...path]/route.ts`；`apps/skill/scripts/postbuild-export.mjs` |
| www 的 sitemap 只含主站 | `apps/www/app/sitemap.ts`（`paths = ['/', '/projects', '/blog']`） |
| www 的 `/docs` 规则 | `apps/www/public/_redirects`（迁移前删除） |
| eval 的 `/docs/*` 资源冲突 | `apps/eval/public/_redirects`；`vendor/agore-eval/docs/public/docs/*` |
| eval 的绝对链接量 | `vendor/agore-eval/docs/content/docs` 中 390 条以 `/zh/docs` 或 `/en/docs` 开头的 Markdown 链接 |
| skill 的相对链接量 | `vendor/agore-skill/docs/content/docs` 中 314 条以 `../` 或 `./` 开头的相对链接 |
| monorepo 的构建入口 | 根 `package.json` 的 `build` / `docs:sync` |

### 5.4 外部文档

- `llms.txt` v2.1 与 Changes：`https://llmstxt.org/`、`https://llmstxt.org/changes.html`
- Google：子域/子目录无偏好、301 传递信号、Domain property 聚合
  `https://developers.google.com/search/help/crawling-index-faq`
- Google：site name 不支持子目录
  `https://developers.google.com/search/docs/appearance/site-names`
- Google：canonical 强度（301 > canonical > sitemap）
  `https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls`
- Cloudflare Pages `_redirects`：2,100 条上限、不支持 domain-level、proxy 只支持站内相对路径
  `https://developers.cloudflare.com/pages/configuration/redirects/`
- Cloudflare cache key：默认含 host；自定义 host 维度是 Enterprise
  `https://developers.cloudflare.com/cache/how-to/cache-keys/`
- Next.js `basePath`：前缀整条路由，构建期固定
  `https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath`
- MDN：localStorage 按 origin 隔离
  `https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage`

---

## 6. 未验证与限制

- `chat.tanstack.com` 在本机 DNS 不解析；仓库文档说明 alias handler 已实现、DNS 仍 held。本文只把它当作“计划/代码已合并、线上未启用”的证据，不推断其最终状态。
- TanStack 的 `/llms-full.txt` 与 `/llms.txt` 相同是当前线上行为；不排除未来改成真正的全文。
- 本文没有在真实 Cloudflare Pages 上演练“一个产物、两个 301 项目”的完整切换；§4.3 B 的 `assetPrefix`/`_next` 合并也**未验证**，需要 spike。
- Google 的 site name、301 信号、canonical 强度来自官方文档；实际排名行为受站点历史、外链、内容质量影响，本文不承诺排名结果。
- 页面数、体积、链接数来自 2026-12-08 的线上/仓库快照；迁移前应重新跑一遍基线。
- 本文不包含实施；`apps/`、`packages/`、Cloudflare、DNS 均未改动。
