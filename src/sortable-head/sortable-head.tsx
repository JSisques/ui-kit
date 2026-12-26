import type { IListState } from '@jsisques/react-kit/list-state';
import type { ComponentProps } from 'react';
import { cn } from '../cn.js';
import { AscendingIcon, DescendingIcon, UnsortedIcon } from '../icons.js';

export interface ISortableHeadProps extends Omit<ComponentProps<'th'>, 'aria-sort'> {
  /** The field of the criteria that this column sorts. */
  field: string;
  /** The result of `useListState`. */
  list: Pick<IListState, 'requestedCriteria' | 'setSorts'>;
}

/** The header of a column that sorts the list: ascending, then descending, then without a sort. */
export function SortableHead({ field, list, className, children, ...props }: ISortableHeadProps) {
  // `requestedCriteria` has the last change before the router navigates, so two fast clicks count as two.
  const direction = list.requestedCriteria.sorts.find((sort) => sort.field === field)?.direction;

  const sort = () => {
    if (direction === undefined) list.setSorts([{ field, direction: 'asc' }]);
    else if (direction === 'asc') list.setSorts([{ field, direction: 'desc' }]);
    else list.setSorts([]);
  };

  return (
    <th
      scope="col"
      aria-sort={direction === undefined ? undefined : direction === 'asc' ? 'ascending' : 'descending'}
      className={cn('text-left text-sm font-medium', className)}
      {...props}
    >
      <button
        type="button"
        onClick={sort}
        className="inline-flex h-9 items-center gap-1 rounded-md px-2 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {children}
        {direction === undefined ? <UnsortedIcon /> : direction === 'asc' ? <AscendingIcon /> : <DescendingIcon />}
      </button>
    </th>
  );
}
