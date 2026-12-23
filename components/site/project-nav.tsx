'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { projects, projectUrl } from '@/lib/projects';
import { cn } from '@/lib/utils';

export function ProjectNav({ locale, label, sitesLabel }: { locale: string; label: string; sitesLabel: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const suppressFocusOpenRef = useRef(false);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!rootRef.current?.contains(document.activeElement)) setOpen(false);
      }}
      onFocus={() => {
        if (!suppressFocusOpenRef.current) setOpen(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          suppressFocusOpenRef.current = true;
          setOpen(false);
          triggerRef.current?.focus();
          requestAnimationFrame(() => {
            suppressFocusOpenRef.current = false;
          });
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setOpen(true);
          requestAnimationFrame(() => rootRef.current?.querySelector<HTMLAnchorElement>('#project-site-menu a')?.focus());
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="project-site-menu"
        className={cn(
          'inline-flex items-center gap-1 rounded-none border px-3 py-1.5 text-[0.8125rem] font-medium transition-colors',
          open
            ? 'border-brand-mint bg-brand-mint text-[#111318]'
            : 'border-transparent text-muted-foreground hover:border-foreground/15 hover:bg-muted/60 hover:text-foreground',
        )}
      >
        {label}
        <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open ? (
        <div
          id="project-site-menu"
          aria-label={sitesLabel}
          className="absolute top-full left-0 z-50 w-[22rem] max-w-[calc(100vw-2rem)] pt-2"
        >
          <div className="border-2 border-foreground/15 bg-popover p-2 shadow-[6px_6px_0_var(--brand-periwinkle)]">
            <p className="border-b border-border px-3 pt-1 pb-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              {sitesLabel}
            </p>
            {projects.map((project) => (
              <a
                key={project.name}
                href={projectUrl(locale, project)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="group flex items-start gap-3 border border-transparent px-3 py-3 transition-colors hover:border-foreground/15 hover:bg-muted/60"
              >
                <span className={cn(
                  'mt-0.5 flex size-8 shrink-0 items-center justify-center border',
                  project.accent === 'mint'
                    ? 'border-brand-mint/50 bg-brand-mint-soft text-brand-mint-ink dark:bg-brand-mint/15 dark:text-brand-mint'
                    : 'border-brand-periwinkle/50 bg-brand-periwinkle-soft text-brand-periwinkle-ink dark:bg-brand-periwinkle/15 dark:text-brand-periwinkle',
                )}>
                  <project.icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-mono text-sm font-semibold">{project.name}</span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-muted-foreground">{project.domain}</span>
                  <span className="mt-1.5 block text-xs leading-5 text-muted-foreground">{project.headline[locale === 'zh' ? 'zh' : 'en']}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
