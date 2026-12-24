'use client';

import { useState, type ReactNode } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { useClipboard } from '@/components/brand/use-clipboard';
import { REGISTRY_PRESETS, REGISTRY_PRESET_IDS, type PresetId } from '@/components/brand/registry-entries';
import { cn } from '@/lib/utils';

export function RegistryTerminal({
  defaultCommand,
  highlightedCommands,
  copyLabel,
  copiedLabel,
  outputLabel,
  className,
}: {
  /** Command shown and copied on the default @agore/agore-brand tab. */
  defaultCommand: string;
  /** Optional server-rendered (Shiki) command lines per package tab. */
  highlightedCommands?: Partial<Record<PresetId, ReactNode>>;
  copyLabel: string;
  copiedLabel: string;
  outputLabel: string;
  className?: string;
}) {
  const [active, setActive] = useState<PresetId>('brand');
  const { copied, copy, reset } = useClipboard(1800);
  const preset = REGISTRY_PRESETS[active];
  const command = active === 'brand' ? defaultCommand : preset.command;
  const highlighted = highlightedCommands?.[active];

  return (
    <div data-surface="dark" data-testid="registry-terminal" className={cn('overflow-hidden border border-[#2A2F3B] bg-[#111318] text-left text-[#F5F5F0] shadow-[0_22px_50px_-42px_rgba(17,19,24,0.65)]', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#181B22] px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Registry package">
          <Terminal className="mr-1.5 size-3.5 text-brand-mint" aria-hidden="true" />
          {REGISTRY_PRESET_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={active === id}
              onClick={() => {
                setActive(id);
                reset();
              }}
              className={cn(
                'min-h-7 border px-2 py-1 font-mono text-[13px] transition-colors sm:text-sm',
                active === id
                  ? 'border-brand-mint/45 bg-brand-mint/10 font-medium text-brand-mint'
                  : 'border-transparent text-[#AAB3C2] hover:border-white/15 hover:text-white',
              )}
            >
              <span lang="en">{REGISTRY_PRESETS[id].label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void copy(command)}
          aria-label={`${copyLabel}: ${command}`}
          className="inline-flex min-h-7 items-center gap-1.5 border border-white/15 bg-white/[0.03] px-2.5 py-1 font-mono text-sm text-[#F5F5F0] transition-colors hover:border-brand-mint/45 hover:text-brand-mint"
        >
          {copied ? <Check className="size-3 text-brand-mint" /> : <Copy className="size-3" />}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      {/* Scroller wraps an inline-block so horizontal padding stays symmetric
          even when the command line overflows and scrolls. */}
      <div className="overflow-x-auto font-mono">
        <div className="inline-block min-w-full px-6 py-5">
          <p data-testid="registry-command" className="text-[15px] leading-7 whitespace-pre sm:text-base">
            <span className="mr-2.5 select-none text-[#AAB3C2]">$</span>
            <span className="text-brand-mint">{highlighted ?? command}</span>
          </p>
          <div className="mt-5 min-w-0 border-t border-white/10 pt-4">
            <p className="text-[13px] tracking-[0.12em] text-[#AAB3C2] uppercase">{outputLabel}</p>
            <ul className="mt-2.5 space-y-1 text-sm text-white/80 sm:text-[15px]">
              {preset.files.map((file) => (
                <li key={file} className="flex items-start gap-2">
                  <span className="text-brand-mint" aria-hidden="true">+</span>
                  <span lang="en" className="break-all">{file}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
