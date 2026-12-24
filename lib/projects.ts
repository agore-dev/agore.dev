import { FlaskConical, Package, type LucideIcon } from 'lucide-react';

export interface ProjectPreviewLine {
  text: string;
  tone?: 'default' | 'muted' | 'accent';
}

export interface Project {
  name: string;
  productTag: string;
  label: Record<'en' | 'zh', string>;
  headline: Record<'en' | 'zh', string>;
  description: Record<'en' | 'zh', string>;
  highlights: Record<'en' | 'zh', string[]>;
  domain: string;
  repo: string;
  license: 'Apache-2.0';
  install: string;
  icon: LucideIcon;
  accent: 'mint' | 'periwinkle';
  preview: {
    title: string;
    command: string;
    lines: ProjectPreviewLine[];
  };
}

/** Public language root for a product site, e.g. https://skill.agore.dev/en. */
export function projectUrl(locale: string, project: Project) {
  return `https://${project.domain}/${locale}`;
}

/** Formal product display names for marketing surfaces such as the hub footer. */
export const projectDisplayName: Record<Project['name'], string> = {
  'agore-skill': 'Agore Skill',
  'agore-eval': 'Agore Eval',
};

export const projects: Project[] = [
  {
    name: 'agore-skill',
    productTag: 'SKILL',
    label: { en: 'Agent Skills', zh: 'Agent Skills' },
    headline: {
      en: 'Ship Agent Skills like software.',
      zh: '像发布软件一样发布 Agent Skills。',
    },
    description: {
      en: 'Bring repeatable checks, context visibility, and Git-tag releases to SKILL.md repositories—without ever modifying your SKILL.md.',
      zh: '把静态检查、上下文预算与独立 Git Tag 发布带进 Skill 仓库，全程不改写你的 SKILL.md。',
    },
    highlights: {
      en: ['Context budget inspection', 'Deterministic CI linting', 'Independent Git-tag releases'],
      zh: ['上下文预算可视化', '离线确定性 Lint', '独立 Git Tag 发布'],
    },
    domain: 'skill.agore.dev',
    repo: 'https://github.com/agore-dev/agore-skill',
    license: 'Apache-2.0',
    install: 'brew install agore-dev/tap/agore-skill',
    icon: Package,
    accent: 'mint',
    preview: {
      title: 'agore-skill — inspect & lint',
      command: 'agore-skill inspect && agore-skill lint --strict',
      lines: [
        { text: 'demo-skill   skills/demo-skill   [v1.2.0]', tone: 'accent' },
        { text: 'L1 Metadata  21 / 120 tokens     ████░░░░░░░░', tone: 'default' },
        { text: 'L2 Body      128 / 2500 tokens   █░░░░░░░░░░░', tone: 'default' },
        { text: 'L3 Tree      references/guide.md (108 tokens)', tone: 'muted' },
        { text: '' },
        { text: '✓ No lint issues found. (0 errors, 0 warnings)', tone: 'accent' },
      ],
    },
  },
  {
    name: 'agore-eval',
    productTag: 'EVAL',
    label: { en: 'Agent Evaluation', zh: 'Agent 评测' },
    headline: {
      en: 'Non-intrusive, black-box Agent evaluation.',
      zh: '无侵入的黑盒 Agent 评测。',
    },
    description: {
      en: 'Separate how you test from what you test. Write a reusable benchmark once, run a comparison matrix across models, agents, and tools, and inspect recorded sessions in the TUI.',
      zh: '把“怎么测”与“测谁”拆开配置。写一次基准，横向对比不同模型、Agent 与工具组合，并在终端直接回看录制过程。',
    },
    highlights: {
      en: ['Reusable YAML benchmarks', 'Multi-axis comparison matrix', 'Session recording & replay'],
      zh: ['可复用 YAML 基准', '多维矩阵横向对比', '过程录制与评分回放'],
    },
    domain: 'eval.agore.dev',
    repo: 'https://github.com/agore-dev/agore-eval',
    license: 'Apache-2.0',
    install: 'brew install agore-dev/tap/agore-eval',
    icon: FlaskConical,
    accent: 'periwinkle',
    preview: {
      title: 'agore-eval — matrix summary',
      command: 'agore-eval eval eval.yaml',
      lines: [
        { text: 'EVALUATION            RESULTS  pass_rate  cost_usd  latency', tone: 'muted' },
        { text: 'agent + skill-v2          100      91.0%   $0.0120    820ms', tone: 'accent' },
        { text: 'agent + baseline          100      78.0%   $0.0114    790ms', tone: 'default' },
        { text: 'TOTAL                     200      84.5%   $0.0234    805ms', tone: 'default' },
        { text: '' },
        { text: '✓ 169 passed · 31 failed · 0 errors', tone: 'accent' },
      ],
    },
  },
];

export const products = ['skill', 'eval'] as const;

export type Product = (typeof products)[number];

export const productConfig: Record<
  Product,
  { name: string; description: Record<'en' | 'zh', string>; license: string }
> = {
  skill: {
    name: 'agore-skill',
    description: {
      en: 'One CLI for the whole Agent Skill lifecycle: init, scaffold, inspect, lint and release with independent git tags. SKILL.md is never rewritten.',
      zh: 'Agent Skill 的生产端 CLI：初始化、脚手架、检查上下文占用、lint，再到用独立 Git 标签发布。SKILL.md 始终保持原样。',
    },
    license: 'Apache-2.0',
  },
  eval: {
    name: 'agore-eval',
    description: {
      en: 'A non-intrusive, black-box evaluation framework: run a matrix of agents, models, skills and MCP servers against reusable benchmarks.',
      zh: '无侵入、黑盒的 Agent 评测框架：用可复用 Benchmark 把 Agent、Model、Skill 组成矩阵逐格运行。',
    },
    license: 'MIT',
  },
};

export const accentClasses = {
  mint: {
    text: 'text-[#0b6b4b] dark:text-brand-mint',
    darkText: 'text-brand-mint',
    bg: 'bg-brand-mint/12',
    border: 'border-brand-mint/25',
    dot: 'bg-brand-mint',
    glow: 'bg-[radial-gradient(closest-side,rgba(104,224,180,0.22),rgba(104,224,180,0.03),transparent)]',
  },
  periwinkle: {
    text: 'text-[#5146b8] dark:text-[#b6b9ff]',
    darkText: 'text-[#b6b9ff]',
    bg: 'bg-brand-periwinkle/12',
    border: 'border-brand-periwinkle/25',
    dot: 'bg-brand-periwinkle',
    glow: 'bg-[radial-gradient(closest-side,rgba(138,143,240,0.24),rgba(138,143,240,0.03),transparent)]',
  },
} as const;
