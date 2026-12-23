import { Download } from 'lucide-react';
import { DrawLine } from '@/components/motion/draw-line';

export function LogoGuides({
  clearSpaceLabel,
  minimumLabel,
  symbolMinimum,
  lockupMinimum,
  symbolAlt = 'Agore symbol construction',
  downloadLabel,
}: {
  clearSpaceLabel: string;
  minimumLabel: string;
  symbolMinimum: string;
  lockupMinimum: string;
  symbolAlt?: string;
  downloadLabel: string;
}) {
  return (
    <div className="border border-foreground/30 bg-card shadow-[7px_7px_0_var(--brand-mint)]">
      <div className="border-b border-border bg-[#f7f7f2] p-6 sm:p-10">
        <div className="relative mx-auto aspect-[72/69] max-w-[34rem] text-[#111318]">
          <img className="block h-full w-full" src="/brand/agore-symbol.svg" alt={symbolAlt} />
          <DrawLine orientation="vertical" className="inset-y-0 left-1/2 w-px bg-[#111318]/15" delay={0.05} />
          <DrawLine orientation="horizontal" className="inset-x-0 top-1/2 h-px bg-[#111318]/15" delay={0.14} />
          <span lang="en" className="absolute top-[2%] left-[2%] hidden font-mono text-[10px] tracking-[0.12em] text-[#555961] sm:block">CONTENT</span>
          <span lang="en" className="absolute right-[2%] bottom-[2%] hidden font-mono text-[10px] tracking-[0.12em] text-[#555961] sm:block">CENTER</span>
        </div>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
        <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground sm:col-span-1">{clearSpaceLabel}</p>
        <div className="sm:col-span-2 sm:text-right">
          <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground">{minimumLabel}</p>
          <p className="mt-2 font-mono text-[10px] text-foreground">{symbolMinimum}</p>
          <p className="mt-1 font-mono text-[10px] text-foreground">{lockupMinimum}</p>
        </div>
      </div>
      <a href="/brand/agore-symbol.svg" download className="flex items-center justify-between gap-3 border-t border-border px-5 py-3 text-xs font-medium transition-colors hover:bg-brand-mint hover:text-[#111318]">
        <span>{downloadLabel}</span>
        <Download className="size-3.5" />
      </a>
    </div>
  );
}
