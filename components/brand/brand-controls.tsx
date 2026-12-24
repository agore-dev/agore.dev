'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

type CopyLabels = { copy: string; copied: string };

function useClipboard(resetDelay = 1600) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), resetDelay);
  };

  return { copied, copy };
}

const lockups = [
  { id: 'agore', title: 'AGORE', src: '/brand/agore-lockup.svg' },
  { id: 'skill', title: 'AGORE | SKILL', src: '/brand/agore-skill-lockup.svg' },
  { id: 'eval', title: 'AGORE | EVAL', src: '/brand/agore-eval-lockup.svg' },
] as const;

export function LockupShowcase({
  lightLabel,
  darkLabel,
  previewLabel,
}: {
  lightLabel: string;
  darkLabel: string;
  previewLabel: string;
}) {
  const [active, setActive] = useState<(typeof lockups)[number]['id']>('agore');
  const [surface, setSurface] = useState<'light' | 'dark'>('light');
  const lockup = lockups.find((item) => item.id === active) ?? lockups[0];
  const src = surface === 'dark' ? lockup.src.replace(/\.svg$/, '-dark.svg') : lockup.src;

  return (
    <div className="brand-panel overflow-hidden" data-testid="primary-lockup">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
        <span lang="en">Primary lockup</span>
        <span lang="en">SVG / Live</span>
      </div>
      <div className="flex flex-wrap gap-1 border-b border-border p-2" aria-label="Lockup">
        {lockups.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={active === item.id}
            onClick={() => setActive(item.id)}
            className={cn(
              'min-h-9 flex-1 border px-2.5 py-2 font-mono text-[9px] tracking-[0.06em] whitespace-nowrap transition-colors',
              active === item.id
                ? 'border-foreground/20 bg-secondary text-foreground'
                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
            )}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div
        className="relative flex min-h-64 items-center justify-center overflow-hidden px-8 py-14 transition-colors sm:min-h-72 sm:px-12"
        style={{ backgroundColor: surface === 'dark' ? '#111318' : '#FFFFFF' }}
      >
        <span className="pointer-events-none absolute top-4 left-4 font-mono text-[9px] tracking-[0.12em]" style={{ color: surface === 'dark' ? '#9BA3B0' : '#555B66' }}>
          01 / {lockup.id.toUpperCase()}
        </span>
        <span className="pointer-events-none absolute right-4 bottom-4 font-mono text-[9px] tracking-[0.12em]" style={{ color: surface === 'dark' ? '#9BA3B0' : '#555B66' }}>
          CONTENT CROP
        </span>
        <img key={src} className="h-auto w-full max-w-[25rem]" src={src} alt={`${lockup.title} — ${surface === 'dark' ? darkLabel : lightLabel}`} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
        <span className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">{previewLabel}</span>
        <div className="flex gap-1" role="group" aria-label={previewLabel}>
          <button
            type="button"
            aria-pressed={surface === 'light'}
            onClick={() => setSurface('light')}
            className={cn(
              'inline-flex min-h-8 items-center gap-1.5 border px-3 font-mono text-[10px] transition-colors',
              surface === 'light' ? 'border-foreground/20 bg-secondary text-foreground' : 'border-transparent text-muted-foreground hover:border-border',
            )}
          >
            <Sun className="size-3.5" />{lightLabel}
          </button>
          <button
            type="button"
            aria-pressed={surface === 'dark'}
            onClick={() => setSurface('dark')}
            className={cn(
              'inline-flex min-h-8 items-center gap-1.5 border px-3 font-mono text-[10px] transition-colors',
              surface === 'dark' ? 'border-foreground/20 bg-secondary text-foreground' : 'border-transparent text-muted-foreground hover:border-border',
            )}
          >
            <Moon className="size-3.5" />{darkLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ColorCard({
  name,
  hex,
  usage,
  constraint,
  labels,
}: {
  name: string;
  hex: string;
  usage: string;
  constraint: string;
  labels: CopyLabels;
}) {
  const { copied, copy } = useClipboard();
  const onColor = hex === '#111318' ? '#F7F7F2' : '#111318';

  return (
    <button
      type="button"
      onClick={() => void copy(hex)}
      aria-label={`${labels.copy} ${name} ${hex}`}
      data-color-hex={hex}
      className="brand-panel group overflow-hidden text-left transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-30px_rgba(17,19,24,0.35)]"
    >
      <span className="relative flex h-44 flex-col justify-between p-5" style={{ backgroundColor: hex, color: onColor }}>
        <span className="w-fit border border-current px-2 py-1 font-mono text-[11px] tracking-[0.04em]">{hex}</span>
        <span className="flex items-end justify-between gap-3">
          <span className="font-display text-2xl font-semibold tracking-[-0.02em]">{name}</span>
          {copied ? <Check className="size-4" /> : <Copy className="size-4 opacity-55 transition-opacity group-hover:opacity-100" />}
        </span>
      </span>
      <span className="block border-t border-border bg-card p-5">
        <span className="block font-mono text-[9px] leading-5 tracking-[0.09em] text-foreground uppercase">{usage}</span>
        <span className="mt-3 block text-xs leading-5 text-muted-foreground">{constraint}</span>
        <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] text-brand-mint-ink">
          {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
          {copied ? labels.copied : labels.copy}
        </span>
      </span>
    </button>
  );
}

export function RegistryCommand({ command, labels }: { command: string; labels: CopyLabels }) {
  const { copied, copy } = useClipboard();

  return (
    <div className="mt-8 overflow-hidden border border-[#2A2F3B] bg-[#111318] text-[#F5F5F0] shadow-[0_22px_50px_-40px_rgba(17,19,24,0.7)]">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-2.5">
        <div className="flex items-center gap-3 font-mono text-[9px] tracking-[0.14em] text-white/45 uppercase">
          <span className="size-1.5 bg-brand-mint" aria-hidden="true" />
          <span lang="en">shadcn / registry</span>
        </div>
        <button
          type="button"
          onClick={() => void copy(command)}
          className="inline-flex min-h-8 items-center gap-1.5 border border-white/15 px-2.5 font-mono text-[10px] text-white/65 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white"
          aria-label={`${labels.copy}: ${command}`}
        >
          {copied ? <Check className="size-3.5 text-brand-mint" /> : <Copy className="size-3.5" />}
          {copied ? labels.copied : labels.copy}
        </button>
      </div>
      <div className="overflow-x-auto px-5 py-6 sm:px-6">
        <code className="font-mono text-xs whitespace-nowrap text-brand-mint sm:text-[13px]">
          <span className="mr-3 select-none text-white/40">$</span>{command}
        </code>
      </div>
    </div>
  );
}
