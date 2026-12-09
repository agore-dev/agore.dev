import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { Sparkles } from 'lucide-react';
import { AgoreMark } from '@/components/ui/agore-mark';

/**
 * A small "published by Agore" status card.
 *
 * This item exists to exercise the two interesting parts of a registry item:
 * an absolute-URL `registryDependencies` entry (agore-mark, a registry:ui item)
 * and an npm `dependencies` entry (@radix-ui/react-slot, lucide-react).
 */
export function AgoreStatusCard({
  title = 'Published by Agore',
  description = 'Data, assets and components are produced once and consumed by every Agore site.',
  asChild = false,
  className,
  ...props
}: React.ComponentProps<'div'> & { asChild?: boolean; description?: React.ReactNode }) {
  const Comp = asChild ? Slot : 'div';
  return (
    <Comp
      data-agore-status-card=""
      className={[
        'flex items-start gap-3 rounded-[13.37px] border border-brand-mint/30 bg-brand-mint/10 p-4',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      <AgoreMark className="size-8" />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-brand-mint-ink">
          <Sparkles className="size-3.5" aria-hidden />
          {title}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </Comp>
  );
}
