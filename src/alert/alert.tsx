import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../cn.js';

// The colors of a meaning are only texts over `card` and `background`, where they can be read.
const variants = {
  neutral: { root: '', title: '' },
  success: { root: 'border-success', title: 'text-success' },
  warning: { root: 'border-warning', title: 'text-warning' },
  destructive: { root: 'border-destructive', title: 'text-destructive' },
};

export interface IAlertProps extends Omit<ComponentProps<'div'>, 'title'> {
  variant?: keyof typeof variants | undefined;
  title: ReactNode;
  description?: ReactNode | undefined;
  /** What the user can do about it, such as a `Button`. */
  action?: ReactNode | undefined;
}

/**
 * A message that stays in the page. The text has to tell what the color of the variant tells.
 * It has no role: pass `role="alert"` or `role="status"` when a screen reader has to announce it,
 * which is not needed for one that is there from the start.
 */
export function Alert({ variant = 'neutral', title, description, action, className, ...props }: IAlertProps) {
  return (
    <div
      className={cn('flex flex-col items-start gap-2 rounded-lg border bg-card p-4 text-sm text-card-foreground', variants[variant].root, className)}
      {...props}
    >
      <p className={cn('font-medium', variants[variant].title)}>{title}</p>
      {description && <div className="text-muted-foreground">{description}</div>}
      {action}
    </div>
  );
}
