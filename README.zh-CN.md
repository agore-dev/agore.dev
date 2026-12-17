<div align="center">

<a href="https://agore.dev/zh">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset=".github/banner-light.svg" />
    <img alt="agore.dev — 面向 Agent 工程的开源工具" src=".github/banner-dark.svg" width="100%" />
  </picture>
</a>

<br />

[English](README.md) | **简体中文**

<br />

[![CI](https://img.shields.io/github/actions/workflow/status/agore-dev/agore.dev/ci.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=CI)](https://github.com/agore-dev/agore.dev/actions/workflows/ci.yml)
[![Health](https://img.shields.io/github/actions/workflow/status/agore-dev/agore.dev/health.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=Health)](https://github.com/agore-dev/agore.dev/actions/workflows/health.yml)
[![Next.js](https://img.shields.io/github/package-json/dependency-version/agore-dev/agore.dev/next?style=flat-square&logo=nextdotjs&logoColor=white&label=Next.js&color=111318)](package.json)
[![Fumadocs](https://img.shields.io/github/package-json/dependency-version/agore-dev/agore.dev/fumadocs-core?style=flat-square&label=Fumadocs&color=152D4F)](package.json)
[![License](https://img.shields.io/badge/License-Apache--2.0-5146B8?style=flat-square)](https://agore.dev/zh)

[![Website](https://img.shields.io/badge/Website-agore.dev-0B6B4B?style=flat-square&logo=cloudflarepages&logoColor=white)](https://agore.dev/zh)
[![shadcn Registry](https://img.shields.io/badge/Registry-shadcn%20UI-152D4F?style=flat-square&logo=shadcnui&logoColor=white)](https://agore.dev/r/registry.json)
[![Stars](https://img.shields.io/github/stars/agore-dev/agore.dev?style=flat-square&logo=github&color=D97706)](https://github.com/agore-dev/agore.dev)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-0B6B4B?style=flat-square&logo=github&logoColor=white)](https://github.com/agore-dev/agore.dev/pulls)
[![X @yufeiminds](https://img.shields.io/badge/X-@yufeiminds-111318?style=flat-square&logo=x&logoColor=white)](https://x.com/yufeiminds)

<p><strong>面向 Agent 工程的开源工具——清晰边界，无框架绑定。</strong></p>

[官网](https://agore.dev/zh) · [设计原则](https://agore.dev/zh/principles) · [工程博客](https://agore.dev/zh/blog) · [agore-skill 文档](https://skill.agore.dev/zh/docs) · [agore-eval 文档](https://eval.agore.dev/zh/docs) · [X @yufeiminds](https://x.com/yufeiminds)

</div>

---

## 简介

**`agore.dev`** 是 **Agore** 的官方生态门户，聚合面向 Agent 工程的小而独立的开源命令行工具，让研发与评测保持清晰可复现。本站承载中英双语主页、设计原则与工程博客，各项目的完整文档则托管在各自独立的子域名站点。同时，本站通过静态构建直接发布原生 **shadcn UI 注册表**（`/r/*.json`），让 Agore 旗下所有站点共享统一的品牌 Token 与交互组件。

## 核心特性

- **生态统一入口**：以中英双语（`en` / `zh`）集中展示 Agore 旗下各独立工具的定位边界与生态脉络。
- **设计原则与工程博客**：基于 Fumadocs MDX 与 RSS 沉淀 Agore 的软件工程原则、设计取舍与版本动态。
- **原生 shadcn UI 注册表**：在 `/r/*.json` 直接发布共享品牌 Token、导航外壳、Mermaid 渲染与终端预览组件，确保各子站视觉与体验一致。
- **纯静态、高可靠且面向 AI 友好**：通过 Cloudflare Pages 纯静态分发，配合每日线上健康巡检与面向 AI Agent 的根索引 [`llms.txt`](https://agore.dev/llms.txt)。

## 文档与社区

前往 **[agore.dev](https://agore.dev/zh)** 浏览生态总览、设计原则、工程博客与各项目文档站点：

| 文档入口 | 内容说明 |
| --- | --- |
| [agore.dev](https://agore.dev/zh) | 中英双语生态主页与项目展示 |
| [设计原则](https://agore.dev/zh/principles) | 品牌起源、克制与边界理念、工程品味与自用验证哲学 |
| [工程博客](https://agore.dev/zh/blog) | 设计笔记、版本动态与工程思考（支持 RSS） |
| [agore-skill 文档](https://skill.agore.dev/zh/docs) | Agent Skill 生命周期 CLI 的完整文档与命令参考 |
| [agore-eval 文档](https://eval.agore.dev/zh/docs) | 无侵入、黑盒 Agent 与 MCP 评测框架文档 |
| [shadcn 注册表](https://agore.dev/r/registry.json) | 公开的原生 shadcn 清单，供 Agore 共享 UI 组件复用 |
| [AI / Agent 索引（`llms.txt`）](https://agore.dev/llms.txt) | 面向 AI Agent 的全生态文档站点索引 |

**社区交流**：[参与贡献 / PR](https://github.com/agore-dev/agore.dev/pulls) · [问题反馈](https://github.com/agore-dev/agore.dev/issues) · [GitHub 组织](https://github.com/agore-dev) · [X @yufeiminds](https://x.com/yufeiminds)

**许可证**：Apache-2.0 © 2026 Agore。
