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
    <div className="brand-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5 font-mono text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
        <span lang="en">Symbol / Geometry 01</span>
        <span lang="en">ViewBox 39.5 37.5 72 69</span>
      </div>
      <div className="brand-blueprint-grid border-b border-[#E2E1D8] px-5 py-8 text-[#111318] sm:px-9 sm:py-10">
        <div className="relative mx-auto aspect-[108/103.5] max-w-[35rem]">
          <div className="absolute inset-0 border border-dashed border-[#111318]/15" aria-hidden="true" />
          <DrawLine orientation="vertical" className="inset-y-[7%] left-1/2 w-px bg-[#111318]/20" delay={0.05} />
          <DrawLine orientation="horizontal" className="inset-x-[7%] top-1/2 h-px bg-[#111318]/20" delay={0.14} />
          <div className="absolute inset-[16.6667%]">
            <div className="absolute -inset-px border border-[#111318]/25" aria-hidden="true" />
            <img className="block h-full w-full" src="/brand/agore-symbol.svg" alt={symbolAlt} />
            <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="39.5 37.5 72 69" aria-hidden="true">
              <g fill="none" stroke="#111318" strokeOpacity=".22" strokeWidth=".45" strokeDasharray="2 2">
                <path d="M47 97L73 45L104 98Z" />
                <circle cx="74" cy="99" r="12" />
              </g>
              <g fill="#111318" fillOpacity=".4">
                <circle cx="47" cy="97" r="1" />
                <circle cx="73" cy="45" r="1" />
                <circle cx="104" cy="98" r="1" />
              </g>
            </svg>
          </div>
          <span lang="en" className="absolute top-[3%] left-[3%] font-mono text-[13px] tracking-[0.1em] text-[#464C57]">CLEAR SPACE / 25%</span>
          <span lang="en" className="absolute top-[3%] right-[3%] font-mono text-[13px] tracking-[0.1em] text-[#464C57]">X 39.5 · Y 37.5</span>
          <span lang="en" className="absolute bottom-[3%] left-[3%] font-mono text-[13px] tracking-[0.1em] text-[#4C46B6]">CONTENT CROP / 72 × 69</span>
          <span lang="en" className="absolute right-[3%] bottom-[3%] font-mono text-[13px] tracking-[0.1em] text-[#464C57]">CENTER 36 · 34.5</span>
        </div>
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-[1.25fr_1fr] sm:p-6">
        <div>
          <p lang="en" className="font-mono text-[13px] tracking-[0.12em] text-brand-periwinkle-ink uppercase">External clear space</p>
          <p className="mt-2 font-mono text-[13px] leading-5 text-muted-foreground">{clearSpaceLabel}</p>
        </div>
        <div className="sm:border-l sm:border-border sm:pl-5">
          <p className="font-mono text-[13px] tracking-[0.12em] text-muted-foreground uppercase">{minimumLabel}</p>
          <p className="mt-2 font-mono text-[13px] leading-5 text-foreground">{symbolMinimum}<br />{lockupMinimum}</p>
        </div>
      </div>
      <a href="/brand/agore-symbol.svg" download className="flex items-center justify-between gap-3 border-t border-border px-5 py-3.5 text-[15px] font-medium transition-colors hover:bg-secondary">
        <span>{downloadLabel}</span>
        <Download className="size-3.5 text-brand-mint-ink" />
      </a>
    </div>
  );
}
