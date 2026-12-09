import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Token-only Agore button.
 *
 * Every colour is a CSS variable supplied by the host: semantic tokens such as
 * `--primary` plus the namespaced `--agore-*` defaults published by
 * `agore-tokens`. There is no hex literal in this file, so a consumer can
 * re-theme the button without editing it.
 */
function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ');
}

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90',
        brand:
          'bg-[color:var(--agore-mint)] text-[color:var(--agore-mint-ink)] shadow-sm hover:opacity-90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/75',
        outline:
          'border border-border bg-transparent hover:border-foreground/25 hover:bg-muted/60',
        ghost: 'hover:bg-muted hover:text-foreground',
        link: 'text-foreground underline-offset-4 hover:underline',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 gap-1.5 rounded-md px-3 text-[0.8125rem]',
        lg: 'h-12 rounded-xl px-6 text-[0.9375rem]',
        icon: 'size-9 rounded-lg',
        'icon-sm': 'size-8 rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface AgoreButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function AgoreButton({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: AgoreButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="agore-button"
      className={cx(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants as agoreButtonVariants };
