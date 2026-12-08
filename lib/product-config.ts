export const products = ['skill', 'eval'] as const;

export type Product = (typeof products)[number];

export function isProduct(value: string | undefined | null): value is Product {
  return value === 'skill' || value === 'eval';
}

export interface ProductConfig {
  id: Product;
  name: string;
  title: { en: string; zh: string };
  description: { en: string; zh: string };
  github: { user: string; repo: string; branch: string };
  license: string;
}

export const productConfig: Record<Product, ProductConfig> = {
  skill: {
    id: 'skill',
    name: 'agore-skill',
    title: {
      en: 'agore-skill — Ship Agent Skills like software',
      zh: 'agore-skill — 像发布软件一样发布 Agent Skills',
    },
    description: {
      en: 'One CLI for the whole Agent Skill lifecycle: init, scaffold, inspect, lint and release with independent git tags. SKILL.md is never rewritten.',
      zh: 'Agent Skill 的生产端 CLI：初始化、脚手架、检查上下文占用、lint，再到用独立 Git 标签发布。SKILL.md 始终保持原样。',
    },
    github: { user: 'agore-dev', repo: 'agore-skill', branch: 'main' },
    license: 'Apache-2.0',
  },
  eval: {
    id: 'eval',
    name: 'agore-eval',
    title: {
      en: 'agore-eval — Non-intrusive agent evaluation',
      zh: 'agore-eval — 无侵入 Agent 评测框架',
    },
    description: {
      en: 'A non-intrusive, black-box evaluation framework: run a matrix of agents, models, skills and MCP servers against reusable benchmarks.',
      zh: '无侵入、黑盒的 Agent 评测框架：用可复用 Benchmark 把 Agent、Model、Skill 组成矩阵逐格运行。',
    },
    github: { user: 'agore-dev', repo: 'agore-eval', branch: 'main' },
    license: 'MIT',
  },
};

export function docsBasePath(locale: string, product: Product) {
  return `/${locale}/${product}/docs`;
}

export function productBasePath(locale: string, product: Product) {
  return `/${locale}/${product}`;
}
