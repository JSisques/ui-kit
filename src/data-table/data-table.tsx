import type { IListState } from '@jsisques/react-kit/list-state';
import { type ReactNode, useRef, useState } from 'react';
import { Alert } from '../alert/alert.js';
import { Button } from '../button/button.js';
import { cn } from '../cn.js';
import { type IPaginationLabels, type IPaginationProps, Pagination } from '../pagination/pagination.js';
import { Skeleton } from '../skeleton/skeleton.js';
import { SortableHead } from '../sortable-head/sortable-head.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table/table.js';

export interface IDataTableColumn<TItem> {
  id: string;
  header: ReactNode;
  cell: (item: TItem) => ReactNode;
  /** The field of the criteria that this column sorts. Without it, the column does not sort. */
  sortField?: string | undefined;
}

export interface IDataTableLabels extends IPaginationLabels {
  /** The name of the table for a screen reader, such as "Orders". */
  table: string;
  /** What a screen reader says during the first load. */
  loading: string;
  /** What a screen reader says while another page loads. */
  updating: string;
  error: string;
  /** The button that loads again after an error. */
  retry: string;
}

export interface IDataTableProps<TItem> {
  /** The result of `useListState`. */
  list: Pick<IListState, 'requestedCriteria' | 'setSorts' | 'setPage'>;
  /** The result of `usePaginatedQuery`. */
  query: {
    readonly data: (IPaginationProps['page'] & { readonly items: readonly TItem[] }) | undefined;
    readonly error: Error | null;
    readonly isFetching: boolean;
    readonly isPlaceholderData: boolean;
    readonly refetch: () => unknown;
  };
  rowKey: (item: NoInfer<TItem>) => string | number;
  columns: readonly IDataTableColumn<NoInfer<TItem>>[];
  labels: IDataTableLabels;
  /** What to show in place of the rows when there are none, such as an `Empty`. */
  empty: ReactNode;
  className?: string | undefined;
}

/** A list of react-kit: its rows, its pages, and what to show while it loads, when it fails and when it is empty. */
export function DataTable<TItem>({ list, query, rowKey, columns, labels, empty, className }: IDataTableProps<TItem>) {
  const { error, isFetching, isPlaceholderData, refetch } = query;
  const isLoading = !query.data && !error;

  // When another page fails, react-query drops the previous one, and its rows and pages would go away.
  // A first load forgets it, because it can be of another list.
  const [lastPage, setLastPage] = useState(query.data);
  if ((query.data || isLoading) && lastPage !== query.data) setLastPage(query.data);
  const data = query.data ?? (error ? lastPage : undefined);
  const isOutdated = isPlaceholderData || (data && !query.data);
  const root = useRef<HTMLDivElement>(null);

  const retry = () => {
    // The button goes away with the error, and the focus would be lost with it.
    root.current?.focus();
    refetch();
  };

  return (
    <div ref={root} tabIndex={-1} className={cn('flex min-w-0 flex-col gap-4 outline-none', className)}>
      {/* Always there, because a screen reader only announces the changes of a status that it already knows. */}
      <span role="status" className="sr-only">
        {isLoading ? labels.loading : isPlaceholderData ? labels.updating : null}
      </span>
      {error && (
        <Alert
          role="alert"
          variant="destructive"
          title={labels.error}
          action={
            <Button variant="outline" size="sm" loading={isFetching} onClick={retry}>
              {labels.retry}
            </Button>
          }
        />
      )}
      {(data || isLoading) && (
        <Table aria-label={labels.table}>
          <TableHeader>
            <TableRow>
              {columns.map(({ id, header, sortField }) =>
                sortField === undefined ? (
                  <TableHead key={id}>{header}</TableHead>
                ) : (
                  <SortableHead key={id} field={sortField} list={list}>
                    {header}
                  </SortableHead>
                ),
              )}
            </TableRow>
          </TableHeader>
          <TableBody className={cn('transition-opacity motion-reduce:transition-none', isOutdated && 'opacity-60')}>
            {data?.items.map((item) => (
              <TableRow key={rowKey(item)}>
                {columns.map(({ id, cell }) => (
                  <TableCell key={id}>{cell(item)}</TableCell>
                ))}
              </TableRow>
            ))}
            {data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length}>{empty}</TableCell>
              </TableRow>
            )}
            {isLoading &&
              Array.from({ length: 5 }, (_, index) => (
                <TableRow key={index}>
                  {columns.map(({ id }) => (
                    <TableCell key={id}>
                      {/* The height of a line of text, so the rows do not move when they arrive. */}
                      <Skeleton className="h-5 w-3/4" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      )}
      {/* An empty page that is not the first still needs the way back. */}
      {data && (data.items.length > 0 || data.hasPrevious) && <Pagination page={data} list={list} labels={labels} />}
    </div>
  );
}
