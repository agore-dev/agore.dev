import { ArrowUpRight } from 'lucide-react';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';
import { BorderBeam } from '@/components/magicui/border-beam';
import { AgoreMark } from '@/components/brand/logo';
import type { Dictionary } from '@/lib/i18n/en';
import type { Locale } from '@/lib/i18n/config';
import { projects } from '@/lib/projects';
import { cn } from '@/lib/utils';
import { localePath } from '@/lib/i18n/config';

function ProjectNode({
  project,
  locale,
  visitLabel,
}: {
  project: (typeof projects)[number];
  locale: Locale;
  visitLabel: string;
}) {
  return (
    <a
      href={localePath(locale, project.path)}
      className="group relative flex min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-4 transition-colors hover:border-white/25 hover:bg-white/[0.06] md:p-5"
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            'flex size-9 items-center justify-center rounded-lg border',
            project.accent === 'mint'
              ? 'border-brand-mint/25 bg-brand-mint/10 text-brand-mint'
              : 'border-brand-periwinkle/25 bg-brand-periwinkle/10 text-brand-periwinkle',
          )}
        >
          <project.icon className="size-4" />
        </span>
        <ArrowUpRight className="size-3.5 text-white/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/70" />
      </div>
      <p className="mt-5 font-mono text-[12.5px] font-medium text-white/85">{project.name}</p>
      <p className="mt-0.5 font-mono text-[10px] text-white/35">{project.domain}</p>
      <span className="mt-3 inline-flex items-center gap-1 text-[10px] text-white/35 transition-colors group-hover:text-brand-mint">
        {visitLabel}
        <span aria-hidden="true">→</span>
      </span>
    </a>
  );
}

export function EcosystemMap({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const labels = dict.home.map;

  return (
    <div className="relative mx-auto mt-12 w-full max-w-5xl">
      <div className="absolute -inset-x-8 top-8 h-40 rounded-full bg-brand-mint/10 blur-[80px]" />
      <div className="bg-brand-periwinkle/10 absolute -right-10 -bottom-10 size-56 rounded-full blur-[80px]" />

      <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0a0f17]/95 shadow-[0_50px_140px_-50px_rgba(0,0,0,0.95)]">
        <BorderBeam size={220} duration={14} borderRadius={16} />
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3 md:px-5">
          <div className="flex items-center gap-2.5 font-mono text-[11px]">
            <span className="size-1.5 rounded-full bg-brand-mint" />
            <span className="text-white/70">agore.dev</span>
            <span className="text-white/20">/</span>
            <span className="text-white/35">{labels.umbrella}</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[9.5px] text-white/30">
            <span>
              {projects.length} {labels.projectSites}
            </span>
            <span className="size-1 rounded-full bg-white/15" />
            <span>{labels.openSource}</span>
          </div>
        </div>

        <AnimatedGridPattern
          className="text-white/[0.07]"
          maxOpacity={0.16}
          numSquares={26}
          width={44}
          height={44}
          duration={6}
        />

        <div className="relative p-5 md:p-8">
          <div className="pointer-events-none absolute top-1/2 right-[16%] left-[16%] hidden -translate-y-1/2 border-t border-dashed border-white/10 lg:block" />

          <div className="relative grid items-center gap-3 lg:grid-cols-[1fr_auto_1fr]">
            <ProjectNode project={projects[0]} locale={locale} visitLabel={labels.visit} />

            <div className="flex flex-col items-center justify-center gap-3 px-4 py-6 lg:py-0">
              <div className="relative flex size-20 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
                <span className="absolute inset-0 rounded-2xl bg-brand-mint/5 blur-md" />
                <AgoreMark className="relative size-10" />
              </div>
              <div className="text-center">
                <p className="font-mono text-[12px] font-medium text-white/85">
                  agore.dev
                </p>
                <p className="mt-0.5 font-mono text-[9px] tracking-[0.12em] text-white/30 uppercase">
                  {labels.theUmbrella}
                </p>
              </div>
            </div>

            <ProjectNode project={projects[1]} locale={locale} visitLabel={labels.visit} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/8 px-4 py-3 font-mono text-[9.5px] text-white/30 md:px-5">
          <span>{labels.independentSites}</span>
          <span className="size-1 rounded-full bg-white/15" />
          <span>{labels.sharedStandards}</span>
          <span className="size-1 rounded-full bg-white/15" />
          <span>{labels.oneCommunity}</span>
          <span className="ml-auto hidden text-white/20 sm:inline">{labels.linksOnly}</span>
        </div>
      </div>
    </div>
  );
}
