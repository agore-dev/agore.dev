import { Download } from 'lucide-react';

export function LogoGuides({
  clearSpaceLabel,
  minimumLabel,
  symbolMinimum,
  lockupMinimum,
  downloadLabel,
}: {
  clearSpaceLabel: string;
  minimumLabel: string;
  symbolMinimum: string;
  lockupMinimum: string;
  downloadLabel: string;
}) {
  return (
    <div className="border border-border bg-card">
      <div className="border-b border-border bg-[#f7f7f2] p-6 sm:p-10">
        <div className="relative mx-auto aspect-square max-w-[34rem] text-[#111318]">
          <img className="block h-full w-full" src="/brand/agore-symbol.svg" alt="Agore symbol construction" />
          <span className="pointer-events-none absolute inset-[16.6667%] border border-dashed border-[#8A8FF0]/65" aria-hidden="true" />
          <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#111318]/15" aria-hidden="true" />
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#111318]/15" aria-hidden="true" />
          <span className="absolute top-[2%] left-[2%] font-mono text-[10px] tracking-[0.12em] text-[#111318]/55">25</span>
          <span className="absolute top-[2%] right-[2%] font-mono text-[10px] tracking-[0.12em] text-[#111318]/55">150</span>
          <span className="absolute right-[18%] bottom-[18%] font-mono text-[10px] tracking-[0.12em] text-[#111318]/45">100</span>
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
      <a href="/brand/agore-symbol.svg" download className="inline-flex items-center gap-2 border-t border-border px-5 py-3 text-xs font-medium transition-colors hover:bg-muted">
        <Download className="size-3.5" />
        {downloadLabel}
      </a>
    </div>
  );
}
