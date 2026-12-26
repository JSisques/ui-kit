import type { IListState } from '@jsisques/react-kit/list-state';
import { Button } from '../button/button.js';
import { cn } from '../cn.js';

export interface IPaginationLabels {
  /** The name of the navigation for a screen reader, such as "Pages of orders". */
  nav: string;
  previous: string;
  next: string;
  status: (page: number, totalPages: number) => string;
  /** The name of the button of a page, such as "Go to page 5". Without it, there are no page numbers. */
  page?: ((page: number) => string) | undefined;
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

/** The pages with a button: the first, the last and the ones near the current one. A gap is the pages in between. */
function visiblePages(page: number, totalPages: number): (number | 'start-gap' | 'end-gap')[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
  // Always 7 places in a long list, so the buttons do not move under the pointer.
  if (totalPages <= 7) return range(1, totalPages);
  if (page <= 4) return [...range(1, 5), 'end-gap', totalPages];
  if (page >= totalPages - 3) return [1, 'start-gap', ...range(totalPages - 4, totalPages)];
  return [1, 'start-gap', page - 1, page, page + 1, 'end-gap', totalPages];
}

/** Moves a list to the previous and next page, and to a page by its number when `labels.page` is given. */
export function Pagination({ page: { page, totalPages, hasPrevious, hasNext }, list, labels, className }: IPaginationProps) {
  const { page: pageLabel } = labels;
  return (
    <nav aria-label={labels.nav} className={cn('flex items-center justify-between gap-4', pageLabel && 'flex-wrap', className)}>
      {/* They stay focusable when disabled, so the keyboard does not lose its place on the first and last page. */}
      <Button variant="outline" focusableWhenDisabled disabled={!hasPrevious} onClick={() => list.setPage(page - 1)}>
        {labels.previous}
      </Button>
      {/* With the page numbers it is only for a screen reader, which hears the change of page. */}
      <span role="status" className={pageLabel ? 'sr-only' : 'text-center text-sm text-muted-foreground'}>
        {labels.status(page, totalPages)}
      </span>
      {pageLabel && (
        // In a narrow screen, the numbers take their own line below the other buttons.
        <ul className="order-last flex basis-full flex-wrap justify-center gap-0.5 sm:order-none sm:basis-auto sm:gap-1">
          {visiblePages(page, totalPages).map((item) =>
            typeof item === 'number' ? (
              <li key={item}>
                <Button
                  variant={item === page ? 'primary' : 'ghost'}
                  className="min-w-9 px-2"
                  aria-label={pageLabel(item)}
                  aria-current={item === page ? 'page' : undefined}
                  onClick={() => list.setPage(item)}
                >
                  {item}
                </Button>
              </li>
            ) : (
              <li key={item} aria-hidden="true" className="flex w-9 items-center justify-center text-sm text-muted-foreground">
                …
              </li>
            ),
          )}
        </ul>
      )}
      <Button variant="outline" focusableWhenDisabled disabled={!hasNext} onClick={() => list.setPage(page + 1)}>
        {labels.next}
      </Button>
    </nav>
  );
}
