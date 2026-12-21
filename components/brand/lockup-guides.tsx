import { Download } from 'lucide-react';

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
  const dividerX = ((350 - 44.2) / width) * 100;

  return (
    <figure className="border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-3 font-mono text-[10px] tracking-[0.12em] text-muted-foreground">
        <span>{title}</span>
        <span>CONTENT CROP</span>
      </div>
      <div className="bg-[#f7f7f2] p-5 text-[#1A1D24] sm:p-8">
        <div className="relative" style={{ aspectRatio: `${width} / 61.5` }}>
          <img className="block h-auto w-full" src={src} alt={title} />
          <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#1A1D24]/15" aria-hidden="true" />
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#1A1D24]/15" aria-hidden="true" />
          <span className="pointer-events-none absolute inset-x-0 top-[77.235%] h-px border-t border-dashed border-[#8A8FF0]" aria-hidden="true" />
          {divider ? (
            <span className="pointer-events-none absolute inset-y-0 w-px bg-[#1A1D24]/35" style={{ left: `${dividerX}%` }} aria-hidden="true" />
          ) : null}
          <span className="absolute top-[77.235%] right-[2%] -translate-y-1/2 bg-[#f7f7f2] px-1 font-mono text-[8px] tracking-[0.06em] text-[#8A8FF0]">BASELINE</span>
          <span className="absolute top-1/2 left-[2%] -translate-y-1/2 bg-[#f7f7f2] px-1 font-mono text-[8px] tracking-[0.06em] text-[#1A1D24]/50">CENTER</span>
          {divider ? (
            <span className="absolute top-[3%] -translate-x-1/2 font-mono text-[8px] tracking-[0.06em] text-[#1A1D24]/50" style={{ left: `${dividerX}%` }}>
              DIVIDER
            </span>
          ) : null}
        </div>
      </div>
      <figcaption className="border-t border-border px-5 py-3 font-mono text-[9px] tracking-[0.08em] text-muted-foreground">
        NO BUILT-IN PADDING · BASELINE 92.5 · CENTER 75
      </figcaption>
      {downloadHref && downloadLabel ? (
        <a href={downloadHref} download className="inline-flex items-center gap-2 border-t border-border px-5 py-3 text-xs font-medium transition-colors hover:bg-muted">
          <Download className="size-3.5" />
          {downloadLabel}
        </a>
      ) : null}
    </figure>
  );
}
