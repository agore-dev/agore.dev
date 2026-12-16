import Link from 'next/link';
import { AgoreIcon, AgoreMark } from '@/components/agore/agore-mark';
import { cn } from '@/lib/utils';

export { AgoreIcon, AgoreMark };

/**
 * Unified Icon + HTML text brand lockup shared across all Agore sites.
 */
export function AgoreLogo({
  brandName = 'agore',
  brandProduct,
  brandProductClassName,
  className,
  markClassName,
  wordClassName,
  href = '/',
}: {
  brandName?: string;
  brandProduct?: string;
  brandProductClassName?: string;
  className?: string;
  markClassName?: string;
  wordClassName?: string;
  href?: string | null;
}) {
  const inner = (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <AgoreIcon className={cn('size-7', markClassName)} />
      <span className="inline-flex items-center gap-2.5">
        <span
          className={cn(
            'text-[1.25rem] leading-none font-semibold tracking-[-0.045em] -translate-y-[0.5px]',
            wordClassName,
          )}
        >
          {brandName}
        </span>
        {brandProduct ? (
          <>
            <span aria-hidden className="h-3.5 w-px bg-foreground/20" />
            <span
              className={cn(
                'text-[0.72rem] leading-none font-bold tracking-[0.2em] translate-y-[0.5px]',
                brandProductClassName ?? 'text-muted-foreground',
              )}
            >
              {brandProduct}
            </span>
          </>
        ) : null}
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
