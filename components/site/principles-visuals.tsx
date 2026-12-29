'use client';

import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { Check, GitCommitHorizontal, ShieldCheck, Terminal, Workflow } from 'lucide-react';
import { AgoreMark } from '@/components/brand/logo';
import { MOTION_EASE, useMotionPreferences } from '@/components/motion/preferences';
import {
  dogfoodMaxL1Tokens,
  dogfoodPrimaryEval,
  dogfoodPrimarySkill,
  dogfoodRepoLabel,
  dogfoodShortCommit,
  dogfoodSnapshot,
} from '@/lib/dogfood';
import type { Locale } from '@/lib/i18n/config';

/**
 * 01 · Origin canvas: AgoreMark on a solid dark surface.
 */
export function OriginVisual({
  pronounce,
  tagline,
}: {
  pronounce: string;
  tagline: string;
}) {
  return (
    <div className="relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden border border-[#2A2F3B] bg-[#111318] p-8 text-[#F5F5F0] shadow-[0_22px_50px_-42px_rgba(17,19,24,0.65)] md:min-h-[360px]">
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="flex size-28 items-center justify-center border border-white/20 bg-white/[0.04]">
          <AgoreMark className="size-16" forceDark />
        </div>
        <p className="mt-6 font-mono text-[14px] tracking-[0.22em] text-brand-mint uppercase">
          {pronounce}
        </p>
        <p className="mt-1.5 text-[15px] text-white/75">{tagline}</p>
        <span lang="en" className="mt-4 border border-white/20 bg-white/[0.04] px-3 py-1 font-mono text-[13px] text-white/75">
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
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' as never });
  const { reduced, compact } = useMotionPreferences();
  const show = inView || reduced;
  const drawDuration = reduced ? 0 : compact ? 0.3 : 0.75;

  return (
    <div ref={ref} className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#111318] p-6 text-[#F5F5F0] sm:p-8 lg:p-10">
      {/* Top: what we reject (Monolith) */}
      <div className="relative border border-white/12 bg-white/[0.025] p-4">
        <div className="flex items-center justify-between text-[13px] font-mono">
          <span className="text-white/70 line-through">
            {zh ? '大而全的单体框架' : 'Monolithic framework'}
          </span>
          <span className="border border-rose-400/30 bg-rose-400/10 px-2 py-0.5 text-[13px] text-rose-300/90">
            {zh ? '拒绝捆绑' : 'Avoided'}
          </span>
        </div>
        <div lang="en" className="mt-3 flex flex-wrap gap-1.5">
          {['SDK Lock-in', 'Orchestrator', 'Hosted Cloud', 'Memory DB', 'Proprietary UI'].map(
            (tag) => (
              <span
                key={tag}
                className="border border-dashed border-white/25 px-2 py-1 font-mono text-[13px] text-white/70 line-through"
              >
                {tag}
              </span>
            ),
          )}
        </div>
      </div>

      {/* Center connector */}
      <div className="relative my-4 flex items-center gap-3">
        <motion.span
          aria-hidden="true"
          data-motion-draw=""
          className="h-px flex-1 origin-right bg-brand-mint/30"
          initial={reduced ? false : { scaleX: 0 }}
          animate={show ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: drawDuration, delay: reduced || compact ? 0 : 0.1, ease: MOTION_EASE }}
        />
        <span className="font-mono text-[13px] tracking-[0.16em] text-brand-mint uppercase">
          Agore
        </span>
        <motion.span
          aria-hidden="true"
          data-motion-draw=""
          className="h-px flex-1 origin-left bg-brand-mint/30"
          initial={reduced ? false : { scaleX: 0 }}
          animate={show ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: drawDuration, delay: reduced || compact ? 0 : 0.2, ease: MOTION_EASE }}
        />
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
                  ? 'border border-brand-mint bg-brand-mint/[0.08] p-3.5'
                  : 'border border-dashed border-white/20 bg-white/[0.02] p-3.5'
              }
            >
              <span
                className={
                  tool.active
                    ? 'block font-mono text-[14px] font-semibold text-white'
                    : 'block font-mono text-[14px] text-white/80'
                }
              >
                {tool.name}
              </span>
              <span className="mt-1 block text-[13px] text-white/70">{tool.role}</span>
            </div>
          ))}
        </div>

        {/* Shared substrate rail */}
        <div className="relative flex items-center justify-between overflow-hidden border border-white/15 bg-[#181B22] px-4 py-2.5 font-mono text-[13px] text-white/80">
          <motion.span
            aria-hidden="true"
            data-motion-draw=""
            className="pointer-events-none absolute top-0 left-0 h-px w-full origin-left bg-brand-mint/50"
            initial={reduced ? false : { scaleX: 0 }}
            animate={show ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: drawDuration, delay: reduced || compact ? 0 : 0.35, ease: MOTION_EASE }}
          />
          {!reduced && !compact ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-1 w-6 -translate-y-1/2 bg-brand-mint/80"
              initial={{ left: '0%', opacity: 0 }}
              animate={inView ? { left: ['0%', '100%'], opacity: [0, 0.9, 0] } : { left: '0%', opacity: 0 }}
              transition={{ duration: 1.1, delay: 0.45, ease: 'easeInOut' }}
            />
          ) : null}
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 bg-brand-mint" />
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
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' as never });
  const { reduced, compact } = useMotionPreferences();
  const show = inView || reduced;
  const barDuration = reduced ? 0 : compact ? 0.35 : 0.7;

  return (
    <div ref={ref} className="relative flex min-h-[340px] flex-col justify-between gap-4 overflow-hidden bg-[#111318] p-6 text-[#F5F5F0] sm:p-8 lg:p-10">
      {/* Local TUI card */}
      <div className="relative overflow-hidden border border-white/10 bg-[#181B22]">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/10 bg-white/[0.03] px-4 py-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[13px] text-white/80">
            <Terminal className="size-3 text-brand-mint" />
            {zh ? '本地终端 · 美观直观的 TUI' : 'Local terminal · Polished TUI'}
          </span>
          <a
            href={dogfoodSnapshot.repo}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[13px] text-brand-mint hover:underline"
          >
            {dogfoodRepoLabel}@{dogfoodShortCommit}
          </a>
        </div>
        <div className="space-y-2.5 p-4 font-mono text-[14px]">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="text-white/85">L1 · {dogfoodPrimarySkill.name}</span>
            <span className="text-brand-mint">{dogfoodPrimarySkill.budget.l1Tokens} tokens</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden bg-white/10">
            <motion.div
              data-motion-reveal=""
              className="h-full origin-left bg-brand-mint"
              style={{ width: `${(dogfoodPrimarySkill.budget.l1Tokens / dogfoodMaxL1Tokens) * 100}%` }}
              initial={reduced ? false : { scaleX: 0 }}
              animate={show ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: barDuration, delay: reduced || compact ? 0 : 0.12, ease: MOTION_EASE }}
            />
          </div>
          {dogfoodPrimaryEval ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1">
                <span className="text-white/85">Pass rate · {dogfoodPrimaryEval.skill}</span>
                <span className="text-[#b6b9ff]">
                  {(dogfoodPrimaryEval.withSkillPassRate * 100).toFixed(1)}% · {dogfoodPrimaryEval.cases} cases
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden bg-white/10">
                <motion.div
                  data-motion-reveal=""
                  className="h-full origin-left bg-brand-periwinkle"
                  style={{ width: `${dogfoodPrimaryEval.withSkillPassRate * 100}%` }}
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={show ? { scaleX: 1 } : { scaleX: 0 }}
                  transition={{ duration: barDuration, delay: reduced || compact ? 0 : 0.26, ease: MOTION_EASE }}
                />
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* CI/CD integration card */}
      <div className="relative overflow-hidden border border-brand-periwinkle/40 bg-[#181B22] p-4">
        <div className="flex items-center justify-between font-mono text-[13px]">
          <span className="inline-flex items-center gap-1.5 text-[#b6b9ff]">
            <Workflow className="size-3.5" />
            {zh ? 'CI/CD 流水线 · 自动化门禁' : 'CI/CD Pipeline · Automated Gate'}
          </span>
          <span className="border border-brand-mint bg-brand-mint px-2 py-0.5 text-[13px] font-semibold text-[#111318]">
            exit 0
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 font-mono text-[14px]">
          <div className="flex items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-2 text-white/80">
            <Check className="size-3.5 shrink-0 text-brand-mint" />
            <span>lint --strict --sarif</span>
          </div>
          <div className="flex items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-2 text-white/80">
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
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' as never });
  const { reduced, compact } = useMotionPreferences();
  const show = inView || reduced;
  const stepDuration = reduced ? 0 : compact ? 0.22 : 0.32;
  const stepBaseDelay = compact ? 0.04 : 0.08;
  const stepStagger = compact ? 0.05 : 0.12;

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
      cmd: 'agore skill lint --strict',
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
    <div ref={ref} className="relative flex min-h-[340px] min-w-0 flex-col justify-between overflow-hidden bg-[#111318] p-6 text-[#F5F5F0] sm:p-8 lg:p-10">
      <div className="relative flex flex-wrap items-center justify-between gap-2 font-mono text-[13px] text-white/70">
        <a
          href={dogfoodSnapshot.repo}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-w-0 items-center gap-1.5 break-all hover:text-white"
        >
          <GitCommitHorizontal className="size-3.5 shrink-0 text-brand-mint" />
          {dogfoodRepoLabel}
        </a>
        <span className="inline-flex items-center gap-1.5 border border-brand-mint/40 bg-brand-mint/10 px-2.5 py-0.5 text-[13px] text-brand-mint">
          <ShieldCheck className="size-3" />
          {zh ? '自用验证' : 'Self-hosted CI'}
        </span>
      </div>

      <div className="relative my-5 space-y-3">
        {steps.map((item, idx) => (
          <motion.div
            key={item.step}
            data-motion-reveal=""
            className="relative flex items-start gap-3.5 border border-white/12 bg-white/[0.03] p-4"
            initial={reduced ? false : { opacity: 0, y: compact ? 0 : 6 }}
            animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: compact ? 0 : 6 }}
            transition={{
              duration: stepDuration,
              delay: reduced ? 0 : stepBaseDelay + idx * stepStagger,
              ease: MOTION_EASE,
            }}
          >
            <span className="flex size-7 shrink-0 items-center justify-center border border-brand-mint bg-brand-mint font-mono text-[14px] font-semibold text-[#111318]">
              {item.step}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-white">{item.title}</p>
                <span className="text-[14px] text-white/80">{item.detail}</span>
              </div>
              <p className="mt-1.5 font-mono text-[14px] break-words text-brand-mint">
                $ {item.cmd}
              </p>
            </div>
            {idx < steps.length - 1 ? (
              <motion.span
                aria-hidden="true"
                data-motion-draw=""
                className="pointer-events-none absolute -bottom-3 left-7 h-3 w-px origin-top bg-brand-mint/35"
                initial={reduced ? false : { scaleY: 0 }}
                animate={show ? { scaleY: 1 } : { scaleY: 0 }}
                transition={{
                  duration: stepDuration,
                  delay: reduced ? 0 : stepBaseDelay + (idx + 1) * stepStagger,
                  ease: MOTION_EASE,
                }}
              />
            ) : null}
          </motion.div>
        ))}
      </div>

      <p className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[13px] text-white/70">
        <a
          href={
            dogfoodPrimaryEval?.reportUrl ??
            `${dogfoodSnapshot.repo}/commit/${dogfoodSnapshot.commit}`
          }
          target="_blank"
          rel="noreferrer"
          className="text-brand-mint hover:underline"
        >
          @{dogfoodShortCommit}
        </a>
        <span>{zh ? '自己先天天用 → 发现打磨 → 开源共享' : 'Build → Use daily → Refine → Open source'}</span>
      </p>
    </div>
  );
}
