import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
  action,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'md:flex-col md:items-center md:text-center',
        className,
      )}
    >
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        {eyebrow && (
          <p
            className={cn(
              'eyebrow mb-4',
              align === 'center' ? 'justify-center' : 'border-l-4 border-brand-mint pl-3',
            )}
          >
            {eyebrow}
          </p>
        )}
        <h2 className="h2-display text-foreground">{title}</h2>
        {description && (
          <p className={cn('lede mt-5', align === 'center' && 'mx-auto')}>{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Section({
  children,
  className,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn('container-page scroll-mt-24 py-20 md:py-28', className)}>
      {children}
    </section>
  );
}

export function Dot() {
  return <span className="inline-block size-1 rounded-full bg-current opacity-40" />;
}
