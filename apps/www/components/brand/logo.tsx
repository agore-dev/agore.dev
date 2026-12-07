import Link from 'next/link';
import { cn } from '@/lib/utils';

export function AgoreMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label="Agore"
      className={cn('shrink-0', className)}
    >
      <path
        d="M22 74 L48 22"
        fill="none"
        stroke="var(--brand-mint)"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M56 43 L79 75"
        fill="none"
        stroke="var(--brand-periwinkle)"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <circle cx="49" cy="76" r="7.5" className="fill-foreground" />
      <circle cx="22" cy="74" r="2.8" className="fill-brand-mint" />
    </svg>
  );
}

export function AgoreLogo({
  className,
  markClassName,
  wordClassName,
  href = '/',
}: {
  className?: string;
  markClassName?: string;
  wordClassName?: string;
  href?: string | null;
}) {
  const inner = (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <AgoreMark className={cn('size-7', markClassName)} />
      <span
        className={cn(
          'text-[1.42rem] leading-none font-semibold tracking-[-0.055em]',
          wordClassName,
        )}
      >
        agore
      </span>
    </span>
  );

  if (href === null) return inner;

  return (
    <Link
      href={href}
      aria-label="Agore home"
      className="rounded-md transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      {inner}
    </Link>
  );
}
