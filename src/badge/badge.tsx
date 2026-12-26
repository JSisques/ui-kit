import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../cn.js';

/** The classes of a badge, for an element that is not one, such as a link. */
export const badgeVariants = cva(
  // At most the 20px line of a table cell, and at its top, so the row keeps its height.
  // `w-fit` keeps it from stretching across a column such as a `Card`.
  'inline-flex h-5 w-fit items-center rounded-md border px-2 align-top text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  {
    variants: {
      // Only a link answers to the pointer. `success` and `warning` do not fade, or their text could not be read.
      variant: {
        primary: 'border-transparent bg-primary text-primary-foreground [a]:hover:bg-primary/90',
        secondary: 'border-transparent bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        outline: 'border-input bg-background [a]:hover:bg-accent [a]:hover:text-accent-foreground',
        success: 'border-transparent bg-success text-success-foreground [a]:hover:underline',
        warning: 'border-transparent bg-warning text-warning-foreground [a]:hover:underline',
        destructive: 'border-transparent bg-destructive text-destructive-foreground [a]:hover:bg-destructive/90',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
);

export interface IBadgeProps extends Omit<ComponentProps<'span'>, 'className'>, VariantProps<typeof badgeVariants> {
  className?: string | undefined;
}

/** A short status. For one that is a link, give `badgeVariants()` to the link. */
export function Badge({ variant, className, ...props }: IBadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
