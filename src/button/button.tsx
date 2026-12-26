import { Button as BaseButton } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../cn.js';
import { SpinnerDrawing } from '../spinner/spinner.js';

/** The classes of a button, for an element that is not one, such as a link. */
export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
      },
      size: {
        sm: 'h-8 px-3',
        md: 'h-9 px-4',
        icon: 'size-9',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface IButtonProps extends Omit<ComponentProps<typeof BaseButton>, 'className'>, VariantProps<typeof buttonVariants> {
  className?: string | undefined;
  /** An action is running: it shows a spinner, cannot be pressed and keeps the focus and its width. */
  loading?: boolean | undefined;
}

/** A button of type `button`. The one that sends a form needs `type="submit"`. */
export function Button({ variant, size, className, loading, children, ...props }: IButtonProps) {
  return (
    <BaseButton
      className={cn(buttonVariants({ variant, size }), loading && 'relative', className)}
      {...props}
      // `focusableWhenDisabled` leaves out the `disabled` attribute, which would drop the focus.
      {...(loading && { disabled: true, focusableWhenDisabled: true, 'aria-busy': true })}
    >
      {loading ? (
        <>
          {/* Still there, so the width and the name stay. `invisible` would remove the name. */}
          <span className="inline-flex items-center gap-[inherit] opacity-0">{children}</span>
          <span className="absolute inset-0 flex items-center justify-center">
            <SpinnerDrawing />
          </span>
        </>
      ) : (
        children
      )}
    </BaseButton>
  );
}
