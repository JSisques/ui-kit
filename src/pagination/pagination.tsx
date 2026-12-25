import type { IListState } from '@jsisques/react-kit/list-state';
import { Button } from '../button/button.js';
import { cn } from '../cn.js';

export interface IPaginationLabels {
  /** The name of the navigation for a screen reader, such as "Pages of orders". */
  nav: string;
  previous: string;
  next: string;
  status: (page: number, totalPages: number) => string;
}

export interface IPaginationProps {
  /** The page on screen: the `data` of `usePaginatedQuery`. */
  page: {
    readonly page: number;
    readonly totalPages: number;
    readonly hasPrevious: boolean;
    readonly hasNext: boolean;
  };
  /** The result of `useListState`. */
  list: Pick<IListState, 'setPage'>;
  labels: IPaginationLabels;
  className?: string | undefined;
}

/** Moves a list to the previous and next page. */
export function Pagination({ page: { page, totalPages, hasPrevious, hasNext }, list, labels, className }: IPaginationProps) {
  return (
    <nav aria-label={labels.nav} className={cn('flex items-center justify-between gap-4', className)}>
      {/* They stay focusable when disabled, so the keyboard does not lose its place on the first and last page. */}
      <Button variant="outline" focusableWhenDisabled disabled={!hasPrevious} onClick={() => list.setPage(page - 1)}>
        {labels.previous}
      </Button>
      <span role="status" className="text-center text-sm text-muted-foreground">
        {labels.status(page, totalPages)}
      </span>
      <Button variant="outline" focusableWhenDisabled disabled={!hasNext} onClick={() => list.setPage(page + 1)}>
        {labels.next}
      </Button>
    </nav>
  );
}
