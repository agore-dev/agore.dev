import { Download } from 'lucide-react';
import { DrawLine } from '@/components/motion/draw-line';

function LockupCanvas({
  title,
  src,
  width,
  dividerX,
  dark = false,
}: {
  title: string;
  src: string;
  width: number;
  dividerX: number | null;
  dark?: boolean;
}) {
  const guide = dark ? 'bg-white/15' : 'bg-[#111318]/20';
  const label = dark ? 'text-[#A7ABFF]' : 'text-[#4C46B6]';
  const secondaryLabel = dark ? 'text-[#9BA3B0]' : 'text-[#555B66]';
  const labelBg = dark ? 'bg-[#111318]' : 'bg-white';

  return (
    <div className={`${dark ? 'bg-[#111318]' : 'brand-blueprint-grid'} min-w-0 px-5 py-8 sm:px-7 sm:py-9`}>
      <div className="relative mx-auto w-full max-w-[34rem]" style={{ aspectRatio: `${width} / 69` }}>
        <img className="block h-auto w-full" src={src} alt={`${title}${dark ? ' — dark' : ''}`} />
        <DrawLine orientation="vertical" className={`inset-y-[-12%] left-1/2 w-px ${guide}`} delay={0.05} />
        <DrawLine orientation="horizontal" className={`inset-x-[-3%] top-1/2 h-px ${guide}`} delay={0.12} />
        <DrawLine
          orientation="horizontal"
          className={`inset-x-[-3%] top-[79.71%] h-px border-t border-dashed ${dark ? 'border-[#A7ABFF]' : 'border-[#4C46B6]'}`}
          delay={0.2}
          duration={0.8}
        />
        {dividerX !== null ? (
          <DrawLine orientation="vertical" className={`inset-y-[-12%] w-px ${guide}`} style={{ left: `${dividerX}%` }} delay={0.28} duration={0.75} />
        ) : null}
        <span lang="en" className={`absolute top-[79.71%] right-0 hidden -translate-y-1/2 px-1 font-mono text-[13px] tracking-[0.04em] sm:block ${labelBg} ${label}`}>
          BASELINE 92.5
        </span>
        <span lang="en" className={`absolute top-1/2 left-0 hidden -translate-y-1/2 px-1 font-mono text-[13px] tracking-[0.04em] sm:block ${labelBg} ${secondaryLabel}`}>
          CENTER 72
        </span>
        {dividerX !== null ? (
          <span lang="en" className={`absolute -top-[24%] hidden -translate-x-1/2 font-mono text-[13px] tracking-[0.04em] sm:block ${secondaryLabel}`} style={{ left: `${dividerX}%` }}>
            DIVIDER
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function LockupGuides({
  title,
  src,
  width,
  divider = false,
  downloadHref,
  downloadLabel,
}: {
  title: string;
  src: string;
  width: number;
  divider?: boolean;
  downloadHref?: string;
  downloadLabel?: string;
}) {
  const dividerX = divider ? ((350 - 39.5) / width) * 100 : null;
  const darkSrc = src.replace(/\.svg$/, '-dark.svg');

  return (
    <figure className="brand-panel min-w-0 overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5 font-mono text-[13px] tracking-[0.12em] text-muted-foreground">
        <span>{title}</span>
        <span lang="en" className="uppercase">Content crop / Dual surface</span>
      </div>
      <div className="grid md:grid-cols-2">
        <LockupCanvas title={title} src={src} width={width} dividerX={dividerX} />
        <div className="border-t border-border md:border-t-0 md:border-l">
          <LockupCanvas title={title} src={darkSrc} width={width} dividerX={dividerX} dark />
        </div>
      </div>
      <figcaption lang="en" className="border-t border-border px-5 py-3 font-mono text-[13px] tracking-[0.08em] text-muted-foreground">
        NO BUILT-IN PADDING · BASELINE 92.5 · CENTER 72
      </figcaption>
      {downloadHref && downloadLabel ? (
        <a
          href={downloadHref}
          download
          aria-label={`${downloadLabel}: ${title}`}
          className="flex items-center justify-between gap-3 border-t border-border px-5 py-3.5 text-[15px] font-medium transition-colors hover:bg-secondary"
        >
          <span>{downloadLabel}</span>
          <Download className="size-3.5 text-brand-periwinkle-ink" />
        </a>
      ) : null}
    </figure>
  );
}
