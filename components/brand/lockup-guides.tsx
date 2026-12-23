import { Download } from 'lucide-react';
import { DrawLine } from '@/components/motion/draw-line';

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
  const dividerX = ((350 - 39.5) / width) * 100;

  return (
    <figure className="border border-foreground/25 bg-card shadow-[5px_5px_0_var(--brand-periwinkle)]">
      <div className="flex items-center justify-between border-b border-border px-5 py-3 font-mono text-[10px] tracking-[0.12em] text-muted-foreground">
        <span>{title}</span>
        <span lang="en">CONTENT CROP</span>
      </div>
      <div className="bg-[#f7f7f2] p-5 text-[#1A1D24] sm:p-8">
        <div className="relative" style={{ aspectRatio: `${width} / 69` }}>
          <img className="block h-auto w-full" src={src} alt={title} />
          <DrawLine orientation="vertical" className="inset-y-0 left-1/2 w-px bg-[#1A1D24]/15" delay={0.05} />
          <DrawLine orientation="horizontal" className="inset-x-0 top-1/2 h-px bg-[#1A1D24]/15" delay={0.12} />
          <DrawLine orientation="horizontal" className="inset-x-0 top-[79.71%] h-px border-t border-dashed border-[#8A8FF0]" delay={0.2} duration={0.8} />
          {divider ? (
            <DrawLine orientation="vertical" className="inset-y-0 w-px bg-[#1A1D24]/35" style={{ left: `${dividerX}%` }} delay={0.28} duration={0.75} />
          ) : null}
          <span lang="en" className="absolute top-[79.71%] right-[2%] hidden -translate-y-1/2 bg-[#f7f7f2] px-1 font-mono text-[8px] tracking-[0.06em] text-[#5146b8] sm:block">BASELINE</span>
          <span lang="en" className="absolute top-1/2 left-[2%] hidden -translate-y-1/2 bg-[#f7f7f2] px-1 font-mono text-[8px] tracking-[0.06em] text-[#555961] sm:block">CENTER</span>
          {divider ? (
            <span lang="en" className="absolute top-[3%] hidden -translate-x-1/2 font-mono text-[8px] tracking-[0.06em] text-[#555961] sm:block" style={{ left: `${dividerX}%` }}>
              DIVIDER
            </span>
          ) : null}
        </div>
      </div>
      <figcaption lang="en" className="border-t border-border px-5 py-3 font-mono text-[9px] tracking-[0.08em] text-muted-foreground">
        NO BUILT-IN PADDING · BASELINE 92.5 · CENTER 72
      </figcaption>
      {downloadHref && downloadLabel ? (
        <a
          href={downloadHref}
          download
          aria-label={`${downloadLabel}: ${title}`}
          className="flex items-center justify-between gap-3 border-t border-border px-5 py-3 text-xs font-medium transition-colors hover:bg-brand-periwinkle hover:text-[#111318]"
        >
          <span>{downloadLabel}</span>
          <Download className="size-3.5" />
        </a>
      ) : null}
    </figure>
  );
}
