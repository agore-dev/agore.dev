# agore.dev

The **Agore ecosystem site**: the front door to a family of independent agentic AI projects. It is a
directory, a shared identity, and an ecosystem blog — not a product site or a documentation hub.

Product documentation, releases, and roadmaps live on each project's own site:

- [agore-skill](https://skill.agore.dev)
- [agore-eval](https://eval.agore.dev)

The site is bilingual (English / 中文) with localized routes, metadata, and blog content.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **Tailwind CSS 4**
- **shadcn/ui** for the UI primitives in `components/ui`
- **Magic UI** for the motion details in `components/magicui`
- **Fumadocs MDX** as the headless MDX loader for the ecosystem blog
- **Motion** for animation

## Getting started

```bash
pnpm install
pnpm dev
```

The dev server runs on [http://localhost:3000](http://localhost:3000) unless the port is taken.

```bash
pnpm build       # static export to ./out (runs postbuild)
pnpm typecheck   # tsc --noEmit
pnpm start       # preview ./out with `serve`
pnpm preview     # same as start
```

## Cloudflare Pages

This site is configured as a **static export** (`output: 'export'`), so it deploys to
**Cloudflare Pages**, not Workers.

### Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Framework preset | Next.js (Static HTML Export) |
| Production branch | `main` |
| Build command | `pnpm build` |
| Build output directory | `out` |
| Root directory | empty |
| Environment | `NODE_VERSION=22`, `NEXT_PUBLIC_SITE_URL=https://agore.dev` |

`pnpm build` generates `out/`, runs `scripts/postbuild.mjs`, and copies the custom
`public/404.html` into the export.

### Static-routing notes

- `public/index.html` detects the browser language and redirects to `/en` or `/zh`.
- `public/_redirects` handles legacy `/docs`, `/tools`, `/platform`, and unprefixed routes.
- The old `proxy.ts` was removed because middleware is not supported by static export.
- OG is pre-rendered at `public/og.png`; RSS is generated per locale at build time.
- `public/404.html` is the bilingual static 404 page.

### Deploy

1. Commit and push the repository to GitHub.
2. In Cloudflare, go to **Workers & Pages → Create → Pages → Import an existing Git repository**.
3. Use the settings above.
4. Add the custom domain `agore.dev` after the first deployment.

## i18n

- `/en` and `/zh` are the canonical routes.
- `/` negotiates the locale from the `NEXT_LOCALE` cookie, then `Accept-Language`, and redirects.
- The language switcher in the header preserves the current path and sets the cookie.
- Each page has localized metadata, canonical URLs, and `hreflang` alternates.
- The sitemap lists both locales with alternates; each locale has its own RSS feed.

Copy lives in:

```text
lib/i18n/
  config.ts          locales, helpers, path swapping
  en.ts              English dictionary
  zh.ts              中文 dictionary
  dictionaries.ts    server-side dictionary lookup
  metadata.ts        localized metadata + hreflang helpers
  format.ts          locale-aware date formatting
```

When adding UI copy, add the key to both `en.ts` and `zh.ts`. The `Widen<Dictionary>` type on the
Chinese dictionary keeps the two shapes in sync.

## Structure

```text
app/
  [lang]/              localized site
    (site)/            marketing pages: home, projects, blog, about
    layout.tsx         root layout, locale metadata, theme provider
    not-found.tsx      localized 404
  og/                  social image
  sitemap.ts           bilingual sitemap
components/
  brand/               logo, mark, social icons
  magicui/             vendored Magic UI components
  site/                header, footer, project cards, language switcher
  ui/                  shadcn/ui primitives
content/blog/
  en/                  English posts
  zh/                  中文文章
lib/
  projects.ts          the project directory (skill, eval)
  blog.ts              blog collections + helpers
  shared.ts            site config
app/global.css         design tokens, typography, animations
proxy.ts               locale negotiation + legacy redirects
```

## Adding a project

Edit `lib/projects.ts`:

```ts
{
  name: 'agore-skill',
  label: { en: 'Agent skills', zh: 'Agent 技能' },
  domain: 'skill.agore.dev',
  url: 'https://skill.agore.dev',
  icon: Package,
  accent: 'mint',
}
```

The homepage and `/projects` update from the same source. Cards link out; they do not describe the
project. That is the point of the directory.

## Adding a post

Add an `.mdx` file under both `content/blog/en` and `content/blog/zh`, then list it in each
`meta.json`. Posts are ecosystem-level: announcements, maintenance, governance, and project news.
Product documentation belongs on the project site.

## Brand

The palette and logo come from `artwork/`:

| Token | Value | Use |
| --- | --- | --- |
| Ink | `#152D4F` | primary text, dark buttons |
| Sand | `#FBFCFF` | light background |
| Mint | `#68E0B4` | execution, primary accent |
| Periwinkle | `#8A8FF0` | evaluation, secondary accent |
| Gray | `#7187A7` | secondary text |

Design tokens in `app/global.css` map the brand onto the shadcn variables. `public/` contains the
favicon, app icon, and logo assets from `artwork/`.

## Before deploying

Update the placeholders:

- `lib/shared.ts` — `siteUrl`, GitHub org, X.
- `app/[lang]/layout.tsx` — social handle and metadata.
- `content/blog` — replace or extend the starter posts.

Set `NEXT_PUBLIC_SITE_URL` in your hosting environment (defaults to `https://agore.dev`).

Deploy on Vercel or any Node host. The site uses no external services at runtime.
