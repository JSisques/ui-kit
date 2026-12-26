import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../cn.js';

export interface IEmptyProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode;
  description?: ReactNode | undefined;
  icon?: ReactNode | undefined;
  /** The next step, such as a `Button`. */
  action?: ReactNode | undefined;
}

/** What a list shows when it has nothing. It has no border, so it fits in a page, a `Card` or the cell of a table. */
export function Empty({ title, description, icon, action, className, ...props }: IEmptyProps) {
  return (
    <div className={cn('flex flex-col items-center gap-2 px-4 py-8 text-center text-sm', className)} {...props}>
      {icon && (
        <div aria-hidden="true" className="text-muted-foreground [&_svg]:size-8">
          {icon}
        </div>
      )}
      <p className="font-medium">{title}</p>
      {description && <div className="text-muted-foreground">{description}</div>}
      {action}
    </div>
  );
}
