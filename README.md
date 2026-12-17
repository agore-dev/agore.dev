<div align="center">

<a href="https://agore.dev/en">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset=".github/banner-light.svg" />
    <img alt="agore.dev — Open-source tools for Agent engineering" src=".github/banner-dark.svg" width="100%" />
  </picture>
</a>

<br />

**English** | [简体中文](README.zh-CN.md)

<br />

[![CI](https://img.shields.io/github/actions/workflow/status/agore-dev/agore.dev/ci.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=CI)](https://github.com/agore-dev/agore.dev/actions/workflows/ci.yml)
[![Health](https://img.shields.io/github/actions/workflow/status/agore-dev/agore.dev/health.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=Health)](https://github.com/agore-dev/agore.dev/actions/workflows/health.yml)
[![Next.js](https://img.shields.io/github/package-json/dependency-version/agore-dev/agore.dev/next?style=flat-square&logo=nextdotjs&logoColor=white&label=Next.js&color=111318)](package.json)
[![Fumadocs](https://img.shields.io/github/package-json/dependency-version/agore-dev/agore.dev/fumadocs-core?style=flat-square&label=Fumadocs&color=152D4F)](package.json)
[![License](https://img.shields.io/badge/License-Apache--2.0-5146B8?style=flat-square)](https://agore.dev/en)

[![Website](https://img.shields.io/badge/Website-agore.dev-0B6B4B?style=flat-square&logo=cloudflarepages&logoColor=white)](https://agore.dev/en)
[![shadcn Registry](https://img.shields.io/badge/Registry-shadcn%20UI-152D4F?style=flat-square&logo=shadcnui&logoColor=white)](https://agore.dev/r/registry.json)
[![Stars](https://img.shields.io/github/stars/agore-dev/agore.dev?style=flat-square&logo=github&color=D97706)](https://github.com/agore-dev/agore.dev)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-0B6B4B?style=flat-square&logo=github&logoColor=white)](https://github.com/agore-dev/agore.dev/pulls)
[![X @yufeiminds](https://img.shields.io/badge/X-@yufeiminds-111318?style=flat-square&logo=x&logoColor=white)](https://x.com/yufeiminds)

<p><strong>Open-source tools for Agent engineering — clear boundaries, zero framework lock-in.</strong></p>

[Website](https://agore.dev/en) · [Principles](https://agore.dev/en/principles) · [Blog](https://agore.dev/en/blog) · [agore-skill Docs](https://skill.agore.dev/en/docs) · [agore-eval Docs](https://eval.agore.dev/en/docs) · [X @yufeiminds](https://x.com/yufeiminds)

</div>

---

## Overview

**`agore.dev`** is the official ecosystem hub for **Agore** — a collection of small, standalone open-source CLIs engineered for clear, reproducible Agent workflows. It serves the bilingual landing portal, design principles, and engineering blog while delegating full product documentation to each project's dedicated subdomain. The same static deployment also publishes Agore's native **shadcn UI registry** (`/r/*.json`), keeping shared brand tokens and shell components consistent across every Agore site.

## Key Features

- **Ecosystem Front Door** — Introduces every standalone Agore project, its clear boundary, and its release ethos in one unified bilingual (`en` / `zh`) hub.
- **Design Principles & Engineering Blog** — Documents how Agore builds software—restrained scope, cohesive craft, and daily dogfooding—powered by Fumadocs MDX with RSS feeds.
- **Native shadcn UI Registry** — Publishes shared brand tokens, navigation shell, Mermaid renderer, and terminal preview components directly at `/r/*.json` for zero-drift reuse across subdomains.
- **Static, Fast & AI-Ready** — Exported as plain static files on Cloudflare Pages with automated daily live health checks and a root [`llms.txt`](https://agore.dev/llms.txt) index for AI agents.

## Documentation & Community

Visit **[agore.dev](https://agore.dev/en)** to explore the ecosystem, design principles, blog, and product documentation portals:

| Resource | Description |
| --- | --- |
| [agore.dev](https://agore.dev/en) | Official bilingual hub landing page and project showcase |
| [Design Principles](https://agore.dev/en/principles) | Origin, boundary philosophy, craft standards, and dogfooding ethos |
| [Engineering Blog](https://agore.dev/en/blog) | Design notes, release updates, and essays (with RSS) |
| [agore-skill Docs](https://skill.agore.dev/en/docs) | Documentation and CLI reference for Agent Skill lifecycle tooling |
| [agore-eval Docs](https://eval.agore.dev/en/docs) | Documentation for non-intrusive, black-box Agent & MCP evaluation |
| [shadcn Registry](https://agore.dev/r/registry.json) | Public native shadcn manifest for shared Agore UI components |
| [AI / Agent Index (`llms.txt`)](https://agore.dev/llms.txt) | Machine-readable documentation index across all Agore sites |

**Community**: [Contribute / PRs](https://github.com/agore-dev/agore.dev/pulls) · [Issues](https://github.com/agore-dev/agore.dev/issues) · [GitHub Org](https://github.com/agore-dev) · [X @yufeiminds](https://x.com/yufeiminds)

**License**: Apache-2.0 © 2026 Agore.
