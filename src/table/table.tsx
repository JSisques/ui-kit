import type { ComponentProps } from 'react';
import { cn } from '../cn.js';

/**
 * A native table that scrolls inside its own container when it is too wide.
 * Its `aria-label` or `aria-labelledby` also names the container, which takes the focus so the keyboard can scroll it.
 */
export function Table({ className, ...props }: ComponentProps<'table'>) {
  const { 'aria-label': label, 'aria-labelledby': labelledBy } = props;
  return (
    <div
      role={label || labelledBy ? 'region' : undefined}
      aria-label={label}
      aria-labelledby={labelledBy}
      // Safari does not let the keyboard reach a container that scrolls without it.
      tabIndex={0}
      className="w-full overflow-x-auto rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <table className={cn('w-full text-sm', className)} {...props} />
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead className={cn('[&_tr]:border-b', className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return <tbody className={cn('[&_tr:last-child]:border-b-0', className)} {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return <tr className={cn('border-b', className)} {...props} />;
}

/** The header of a column that does not sort. For one that sorts, use `SortableHead`. */
export function TableHead({ className, children, ...props }: ComponentProps<'th'>) {
  return (
    <th scope="col" className={cn('h-9 px-2 text-left font-medium', className)} {...props}>
      {children}
    </th>
  );
}

export function TableCell({ className, ...props }: ComponentProps<'td'>) {
  return <td className={cn('px-2 py-2.5', className)} {...props} />;
}
