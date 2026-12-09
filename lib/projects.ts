import { FlaskConical, Package, type LucideIcon } from 'lucide-react';

export interface Project {
  name: string;
  label: Record<'en' | 'zh', string>;
  description: Record<'en' | 'zh', string>;
  domain: string;
  icon: LucideIcon;
  accent: 'mint' | 'periwinkle';
}

/** Public language root for a product site, e.g. https://skill.agore.dev/en. */
export function projectUrl(locale: string, project: Project) {
  return `https://${project.domain}/${locale}`;
}

export const projects: Project[] = [
  {
    name: 'agore-skill',
    label: { en: 'Agent Skills', zh: 'Agent 技能框架' },
    description: {
      en: 'Composable skill definitions, packaging, and runtime primitives for equipping AI agents with reliable capabilities.',
      zh: '可组合的 Agent 技能定义、封装与运行时原语，为智能体赋予模块化、可复用的行动能力。',
    },
    domain: 'skill.agore.dev',
    icon: Package,
    accent: 'mint',
  },
  {
    name: 'agore-eval',
    label: { en: 'Agent Evaluation', zh: 'Agent 评测体系' },
    description: {
      en: 'Reproducible benchmarks, trace grading, and automated evaluation pipelines for testing agent behavior in practice.',
      zh: '可复现的评测基准、轨迹分析与自动化检验流水线，量化评估智能体在真实场景下的表现。',
    },
    domain: 'eval.agore.dev',
    icon: FlaskConical,
    accent: 'periwinkle',
  },
];

export const accentClasses = {
  mint: {
    text: 'text-[#0b6b4b] dark:text-brand-mint',
    bg: 'bg-brand-mint/12',
    border: 'border-brand-mint/25',
    dot: 'bg-brand-mint',
  },
  periwinkle: {
    text: 'text-[#5146b8] dark:text-[#b6b9ff]',
    bg: 'bg-brand-periwinkle/12',
    border: 'border-brand-periwinkle/25',
    dot: 'bg-brand-periwinkle',
  },
} as const;
