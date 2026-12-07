import { ArrowUpRight } from 'lucide-react';
import { accentClasses, type Project } from '@/lib/projects';
import { cn } from '@/lib/utils';

export function ProjectCard({
  project,
  label,
  description,
  visitLabel,
  className,
}: {
  project: Project;
  label: string;
  description: string;
  visitLabel: string;
  className?: string;
}) {
  const accent = accentClasses[project.accent];

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'group relative flex min-h-[220px] flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_24px_60px_-40px_rgba(21,45,79,0.5)] md:p-7',
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <span
          className={cn(
            'flex size-11 items-center justify-center rounded-xl border',
            accent.bg,
            accent.border,
            accent.text,
          )}
        >
          <project.icon className="size-5" />
        </span>
        <span className="flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-foreground/20 group-hover:text-foreground">
          <ArrowUpRight className="size-3.5" />
        </span>
      </div>

      <div className="mt-auto pt-8">
        <p className={cn('font-mono text-[10px] tracking-[0.15em] uppercase', accent.text)}>
          {label}
        </p>
        <p className="mt-2 font-mono text-[1.15rem] font-medium tracking-[-0.03em] text-foreground">
          {project.name}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <span className="font-mono text-[12px] text-muted-foreground">{project.domain}</span>
          <span className="h-px w-6 bg-border" />
          <span className="text-[10px] text-muted-foreground/70 transition-colors group-hover:text-foreground">
            {visitLabel}
          </span>
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -bottom-8 font-semibold tracking-[-0.06em] text-foreground/[0.035] select-none"
        style={{ fontSize: '7rem', lineHeight: 0.8 }}
      >
        {project.domain.split('.')[0]}
      </span>
    </a>
  );
}
