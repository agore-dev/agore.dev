import { Check, GitCommitHorizontal, ShieldCheck, Terminal, Workflow } from 'lucide-react';
import { AgoreMark } from '@/components/brand/logo';
import { BorderBeam } from '@/components/magicui/border-beam';
import type { Locale } from '@/lib/i18n/config';

/**
 * 01 · Origin blueprint canvas: geometric construction guides around AgoreMark.
 */
export function OriginVisual({
  pronounce,
  tagline,
}: {
  pronounce: string;
  tagline: string;
}) {
  return (
    <div className="relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#0a0f17] p-8 text-white shadow-[0_28px_80px_-32px_rgba(10,15,23,0.75)] md:min-h-[360px]">
      <BorderBeam size={200} duration={12} borderRadius={24} />
      <div className="surface-grid pointer-events-none absolute inset-0 opacity-[0.16]" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 size-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(104,224,180,0.18),rgba(138,143,240,0.10),transparent)]" />

      {/* Geometric blueprint circles & axes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 320"
        className="pointer-events-none absolute size-[280px] text-white/10"
      >
        <circle cx="160" cy="160" r="128" fill="none" stroke="currentColor" strokeDasharray="3 5" />
        <circle cx="160" cy="160" r="88" fill="none" stroke="currentColor" />
        <line x1="160" y1="16" x2="160" y2="304" stroke="currentColor" strokeDasharray="2 6" />
        <line x1="16" y1="160" x2="304" y2="160" stroke="currentColor" strokeDasharray="2 6" />
      </svg>

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="flex size-28 items-center justify-center rounded-3xl border border-white/12 bg-white/[0.04] backdrop-blur-md">
          <AgoreMark className="size-16" forceDark />
        </div>
        <p className="mt-6 font-mono text-[11px] tracking-[0.22em] text-brand-mint uppercase">
          {pronounce}
        </p>
        <p className="mt-1.5 text-[12.5px] text-white/55">{tagline}</p>
        <span className="mt-4 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-white/55">
          Apache-2.0 · Open Commons
        </span>
      </div>
    </div>
  );
}

/**
 * Principle 01 Visual: Monolith tangle vs. crisp orthogonal tools on plain files & Git.
 */
export function BoundariesVisual({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';

  return (
    <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#0a0f17] p-6 text-white sm:p-8 lg:p-10">
      <div className="pointer-events-none absolute -top-24 -right-24 size-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(104,224,180,0.2),transparent)]" />
      <div className="surface-grid pointer-events-none absolute inset-0 opacity-[0.14]" />

      {/* Top: what we reject (Monolith) */}
      <div className="relative rounded-2xl border border-white/8 bg-white/[0.025] p-4">
        <div className="flex items-center justify-between text-[10.5px] font-mono">
          <span className="text-white/40 line-through">
            {zh ? '大而全的单体框架' : 'Monolithic framework'}
          </span>
          <span className="rounded-full border border-rose-400/25 bg-rose-400/10 px-2 py-0.5 text-[9.5px] text-rose-300/80">
            {zh ? '拒绝捆绑' : 'Avoided'}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 opacity-45">
          {['SDK Lock-in', 'Orchestrator', 'Hosted Cloud', 'Memory DB', 'Proprietary UI'].map(
            (tag) => (
              <span
                key={tag}
                className="rounded-md border border-dashed border-white/15 px-2 py-1 font-mono text-[10px] text-white/60 line-through"
              >
                {tag}
              </span>
            ),
          )}
        </div>
      </div>

      {/* Center connector */}
      <div className="relative my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-brand-mint/40 to-transparent" />
        <span className="font-mono text-[10px] tracking-[0.16em] text-brand-mint uppercase">
          Agore
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-brand-mint/40 to-transparent" />
      </div>

      {/* Bottom: Agore orthogonal tools */}
      <div className="relative space-y-3">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { name: 'agore-skill', role: zh ? '构建与发布' : 'Build & ship', active: true },
            { name: 'agore-eval', role: zh ? '黑盒评测' : 'Evaluation', active: true },
            { name: 'agore-*', role: zh ? '持续演进' : 'Future tools', active: false },
          ].map((tool) => (
            <div
              key={tool.name}
              className={
                tool.active
                  ? 'rounded-xl border border-brand-mint/30 bg-brand-mint/[0.08] p-3.5'
                  : 'rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-3.5'
              }
            >
              <span
                className={
                  tool.active
                    ? 'block font-mono text-[11.5px] font-semibold text-white'
                    : 'block font-mono text-[11.5px] text-white/45'
                }
              >
                {tool.name}
              </span>
              <span className="mt-1 block text-[10.5px] text-white/55">{tool.role}</span>
            </div>
          ))}
        </div>

        {/* Shared substrate rail */}
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0f1724] px-4 py-2.5 font-mono text-[10.5px] text-white/65">
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-brand-mint" />
            {zh ? '标准底座：普通文件 · YAML · Git' : 'Plain files · YAML · Git'}
          </span>
          <span className="text-brand-mint">{zh ? '随时可拆' : 'Zero lock-in'}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Principle 02 Visual: Dual showcase of polished local TUI + clean CI/CD gate.
 */
export function TasteVisual({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';

  return (
    <div className="relative flex min-h-[340px] flex-col justify-between gap-4 overflow-hidden bg-[#0a0f17] p-6 text-white sm:p-8 lg:p-10">
      <div className="pointer-events-none absolute -bottom-24 -left-24 size-[380px] rounded-full bg-[radial-gradient(closest-side,rgba(138,143,240,0.24),transparent)]" />
      <div className="surface-grid pointer-events-none absolute inset-0 opacity-[0.14]" />

      {/* Local TUI card */}
      <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0d1420]/95 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.03] px-4 py-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-white/65">
            <Terminal className="size-3 text-brand-mint" />
            {zh ? '本地终端 · 美观直观的 TUI' : 'Local terminal · Polished TUI'}
          </span>
          <span className="font-mono text-[10px] text-brand-mint">60fps · TTY</span>
        </div>
        <div className="space-y-2.5 p-4 font-mono text-[11.5px]">
          <div className="flex items-center justify-between">
            <span className="text-white/85">L1 Context Budget</span>
            <span className="text-brand-mint">21 / 120 tokens</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-1/4 rounded-full bg-gradient-to-r from-brand-mint to-[#4cc3ff]" />
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-white/85">Matrix Pass Rate</span>
            <span className="text-[#b6b9ff]">91.0% · 200 cases</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[91%] rounded-full bg-gradient-to-r from-brand-periwinkle to-brand-mint" />
          </div>
        </div>
      </div>

      {/* CI/CD integration card */}
      <div className="relative overflow-hidden rounded-2xl border border-brand-periwinkle/30 bg-[#101628]/90 p-4">
        <div className="flex items-center justify-between font-mono text-[10.5px]">
          <span className="inline-flex items-center gap-1.5 text-[#b6b9ff]">
            <Workflow className="size-3.5" />
            {zh ? 'CI/CD 流水线 · 自动化门禁' : 'CI/CD Pipeline · Automated Gate'}
          </span>
          <span className="rounded-full bg-brand-mint/15 px-2 py-0.5 text-[10px] text-brand-mint">
            exit 0
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 font-mono text-[11px]">
          <div className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-3 py-2 text-white/80">
            <Check className="size-3.5 shrink-0 text-brand-mint" />
            <span>lint --strict --sarif</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-3 py-2 text-white/80">
            <Check className="size-3.5 shrink-0 text-brand-mint" />
            <span>report --format json</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Principle 03 Visual: Dogfooding loop inside Agore's own repositories.
 */
export function DogfoodVisual({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';

  const steps = [
    {
      step: '01',
      title: zh ? '真实痛点' : 'Real friction',
      cmd: 'git commit -m "feat: ..."',
      detail: zh ? '先在自己的仓库遇到问题' : 'Hit in our own daily repos',
    },
    {
      step: '02',
      title: zh ? '内部重度使用' : 'Daily dogfooding',
      cmd: 'agore-skill lint && agore-eval eval',
      detail: zh ? '每条 PR 由自家工具守门' : 'Every PR gated by our own CLIs',
    },
    {
      step: '03',
      title: zh ? '打磨顺手后开源' : 'Ship when effortless',
      cmd: 'git tag vX.Y.Z · Apache-2.0',
      detail: zh ? '自己离不开，才交付社区' : 'Released only once we rely on it',
    },
  ];

  return (
    <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#0a0f17] p-6 text-white sm:p-8 lg:p-10">
      <div className="pointer-events-none absolute -top-24 -right-24 size-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(76,195,255,0.18),rgba(104,224,180,0.08),transparent)]" />
      <div className="surface-grid pointer-events-none absolute inset-0 opacity-[0.14]" />

      <div className="relative flex items-center justify-between font-mono text-[10.5px] text-white/50">
        <span className="inline-flex items-center gap-1.5">
          <GitCommitHorizontal className="size-3.5 text-brand-mint" />
          github.com/agore-dev/*
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-mint/30 bg-brand-mint/10 px-2.5 py-0.5 text-[10px] text-brand-mint">
          <ShieldCheck className="size-3" />
          {zh ? '自用验证' : 'Self-hosted CI'}
        </span>
      </div>

      <div className="relative my-5 space-y-3">
        {steps.map((item, idx) => (
          <div
            key={item.step}
            className="relative flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-brand-mint/30 bg-brand-mint/10 font-mono text-[11px] font-semibold text-brand-mint">
              {item.step}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-white">{item.title}</p>
                <span className="text-[11px] text-white/45">{item.detail}</span>
              </div>
              <p className="mt-1.5 truncate font-mono text-[11px] text-[#7dd3fc]">
                $ {item.cmd}
              </p>
            </div>
            {idx < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 left-7 h-3 w-px bg-brand-mint/35"
              />
            ) : null}
          </div>
        ))}
      </div>

      <p className="relative text-right font-mono text-[10.5px] text-white/40">
        {zh ? '自己先天天用 → 发现打磨 → 开源共享' : 'Build → Use daily → Refine → Open source'}
      </p>
    </div>
  );
}
