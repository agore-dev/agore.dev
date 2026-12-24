'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

type WeightOption = 400 | 600 | 700;

export interface TypePreset {
  id: string;
  label: string;
  zhHeadline: string;
  enHeadline: string;
  body: string;
  mono: string;
}

export interface TypeScaleRow {
  token: string;
  size: string;
  leading: string;
  tracking: string;
  sample: string;
  className: string;
}

const WEIGHTS: { value: WeightOption; label: string }[] = [
  { value: 400, label: '400 Regular' },
  { value: 600, label: '600 SemiBold' },
  { value: 700, label: '700 Bold' },
];

export function TypographySpecimen({
  zhSpecimenLabel,
  enSpecimenLabel,
  sansLabel,
  monoLabel,
  weightLabel,
  presetLabel,
  scaleTitle,
  presets,
  scaleRows,
}: {
  zhSpecimenLabel: string;
  enSpecimenLabel: string;
  sansLabel: string;
  monoLabel: string;
  weightLabel: string;
  presetLabel: string;
  scaleTitle: string;
  presets: TypePreset[];
  scaleRows: TypeScaleRow[];
}) {
  const [weight, setWeight] = useState<WeightOption>(700);
  const [presetIndex, setPresetIndex] = useState(0);
  const active = presets[presetIndex] ?? presets[0];

  return (
    <div className="space-y-6" data-testid="typography-specimen">
      <div className="brand-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary/35 px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label={presetLabel}>
            {presets.map((preset, index) => (
              <button
                key={preset.id}
                type="button"
                aria-pressed={presetIndex === index}
                onClick={() => setPresetIndex(index)}
                className={cn(
                  'min-h-8 border px-2.5 py-1 font-mono text-[13px] tracking-[0.03em] transition-colors',
                  presetIndex === index
                    ? 'border-foreground bg-foreground font-medium text-background'
                    : 'border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label={weightLabel}>
            {WEIGHTS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={weight === item.value}
                onClick={() => setWeight(item.value)}
                className={cn(
                  'min-h-8 border px-2 py-1 font-mono text-[13px] transition-colors',
                  weight === item.value
                    ? 'border-foreground/35 bg-secondary font-medium text-foreground'
                    : 'border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                )}
              >
                <span lang="en">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="border-b border-border p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
            <span>{zhSpecimenLabel}</span>
            <span lang="en">Noto Serif SC · W{weight} · LH 1.20</span>
          </div>
          <p
            lang="zh-CN"
            data-testid="zh-type-headline"
            className="font-display-sc mt-6 max-w-5xl text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.2] tracking-[-0.018em] text-foreground"
            style={{ fontWeight: weight }}
            aria-live="polite"
          >
            {active.zhHeadline}
          </p>
        </div>

        <div className="border-b border-border bg-secondary/20 p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
            <span>{enSpecimenLabel}</span>
            <span lang="en">Playfair Display · W{weight} · Tracking -0.025em</span>
          </div>
          <p
            lang="en"
            data-testid="en-type-headline"
            className="font-display-en mt-5 max-w-5xl text-[clamp(1.85rem,3.7vw,3.25rem)] leading-[1.12] tracking-[-0.025em] text-foreground"
            style={{ fontWeight: weight }}
          >
            {active.enHeadline}
          </p>
          <p lang="en" className="mt-4 font-display-en text-lg text-muted-foreground">
            Measured craft, reproducible tooling, open by default.
          </p>
        </div>

        <div className="grid md:grid-cols-2">
          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
              <span>{sansLabel}</span>
              <span lang="en">Inter + Noto Sans SC</span>
            </div>
            <p className="mt-5 font-sans text-[0.9375rem] leading-7 text-foreground/85">{active.body}</p>
            <p lang="en" className="mt-5 font-sans text-sm tracking-[0.04em] text-muted-foreground tabular-nums">
              Aa Bb Cc 0123456789 · 清晰边界 · 可复现工程
            </p>
          </div>
          <div className="border-t border-[#2A2F3B] bg-[#111318] p-6 text-[#F7F7F2] md:border-t-0 md:border-l">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[13px] tracking-[0.12em] text-[#AAB3C2] uppercase">
              <span>{monoLabel}</span>
              <span lang="en">JetBrains Mono</span>
            </div>
            <pre className="mt-5 overflow-x-auto font-mono text-[15px] leading-7 whitespace-pre-wrap text-brand-mint"><code className="inline-block min-w-full px-1">{active.mono}</code></pre>
            <p lang="en" className="mt-5 font-mono text-[14px] text-[#AAB3C2]">
              0O 1lI [] {'{}'} =&gt; != :: --brand-ink: #111318
            </p>
          </div>
        </div>
      </div>

      <div className="brand-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/35 px-5 py-3.5 font-mono text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
          <span>{scaleTitle}</span>
          <span lang="en">Display · Heading · Body · Mono</span>
        </div>
        <div>
          {scaleRows.map((row) => (
            <div key={row.token} className="grid items-baseline gap-3 border-b border-border px-5 py-5 last:border-b-0 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-6">
              <div className="font-mono text-[13px] text-muted-foreground">
                <p className="font-medium text-foreground">{row.token}</p>
                <p lang="en" className="mt-1">{row.size} / {row.leading} · {row.tracking}</p>
              </div>
              <p className={cn('min-w-0 text-foreground', row.className)}>{row.sample}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
