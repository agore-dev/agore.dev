import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-none text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'border border-foreground/20 bg-primary text-primary-foreground shadow-[3px_3px_0_var(--brand-periwinkle)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-[5px_5px_0_var(--brand-periwinkle)] active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_var(--brand-periwinkle)]',
        brand:
          'border border-[#111318]/15 bg-brand-mint text-[#06251a] shadow-[3px_3px_0_#8a8ff0] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#57d6a8] hover:shadow-[5px_5px_0_#8a8ff0] active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_#8a8ff0]',
        secondary:
          'border border-foreground/15 bg-secondary text-secondary-foreground hover:bg-secondary/75 active:translate-y-px',
        outline:
          'border border-foreground/25 bg-transparent hover:border-foreground/45 hover:bg-muted/60 active:translate-y-px',
        ghost: 'hover:bg-muted hover:text-foreground',
        link: 'text-foreground underline-offset-4 hover:underline',
        destructive:
          'border border-destructive/30 bg-destructive text-destructive-foreground hover:bg-destructive/90 active:translate-y-px',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 gap-1.5 px-3 text-[0.8125rem]',
        lg: 'h-12 px-6 text-[0.9375rem]',
        icon: 'size-9',
        'icon-sm': 'size-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
