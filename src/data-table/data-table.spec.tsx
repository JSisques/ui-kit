import { FilterFieldRegistry } from '@jsisques/ddd-kit/domain';
import { type IPageData, type ProblemDetailsError, toPageViewModel } from '@jsisques/ddd-kit/presentation';
import { type IListOptions, useListState } from '@jsisques/react-kit/list-state';
import { usePaginatedQuery } from '@jsisques/react-kit/query';
import { notifyManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataTable, Empty, type IDataTableProps } from '../index.js';

interface IOrder {
  id: string;
  customer: string;
  total: number;
}

const options: IListOptions = { fields: new FilterFieldRegistry({ customer: [] }), defaultPageSize: 2 };

const labels = {
  table: 'Orders',
  loading: 'Loading the orders',
  updating: 'Updating the orders',
  error: 'The orders could not be loaded',
  retry: 'Try again',
  nav: 'Pages of orders',
  previous: 'Previous',
  next: 'Next',
  status: (page: number, totalPages: number) => `Page ${page} of ${totalPages}`,
};

const pageOf = (page: number, ...customers: string[]): IPageData<IOrder> => ({
  items: customers.map((customer, index) => ({ id: `${page}-${index}`, customer, total: 10 })),
  total: customers.length && 4,
  page,
  pageSize: 2,
});

// By default react-query tells the components in a later task, and `act` would not wait for it.
notifyManager.setScheduler(queueMicrotask);

const settle = (end: () => void) =>
  act(async () => {
    end();
    await new Promise((resolve) => setTimeout(resolve));
  });

/** A list with the hooks of react-kit. The test answers each request. */
function renderOrders() {
  const requests: { page: number | undefined; sorts: readonly object[]; answer: (page: IPageData<IOrder>) => void; fail: () => void }[] = [];
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  function Orders() {
    const [queryString, setQueryString] = useState('');
    const list = useListState({ queryString, setQueryString }, options);
    const orders = usePaginatedQuery<IOrder>({
      queryKey: ['orders', list.criteria],
      queryFn: () =>
        new Promise((resolve, reject) =>
          requests.push({
            page: list.criteria.pagination?.page,
            sorts: list.criteria.sorts,
            answer: resolve,
            fail: () => reject(new Error('500') as ProblemDetailsError),
          }),
        ),
    });
    return (
      <DataTable
        className="gap-8"
        list={list}
        query={orders}
        rowKey={(order) => order.id}
        columns={[
          { id: 'customer', header: 'Customer', sortField: 'customer', cell: (order) => order.customer.toUpperCase() },
          { id: 'total', header: 'Total', cell: (order) => `${order.total} €` },
        ]}
        labels={labels}
        empty={<Empty title="No orders yet" />}
      />
    );
  }

  const { container } = render(
    <QueryClientProvider client={client}>
      <Orders />
    </QueryClientProvider>,
  );
  return {
    root: container.firstElementChild!,
    client,
    requests,
    last: () => requests.at(-1)!,
    answer: (page: IPageData<IOrder>) => settle(() => requests.at(-1)!.answer(page)),
    fail: () => settle(() => requests.at(-1)!.fail()),
  };
}

const cells = () => screen.queryAllByRole('cell').map((cell) => cell.textContent);
const says = (text: string) => screen.queryAllByRole('status').some((status) => status.textContent === text);
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

afterEach(cleanup);

describe('DataTable', () => {
  it('should say that the first page loads, and then show its rows', async () => {
    const { answer } = renderOrders();

    expect(says('Loading the orders')).toBe(true);
    expect(cells().join('')).toBe('');
    expect(screen.queryByRole('navigation')).toBeNull();

    await answer(pageOf(1, 'Ana', 'Eva'));

    expect(says('Loading the orders')).toBe(false);
    expect(within(screen.getByRole('table', { name: 'Orders' })).getAllByRole('columnheader').map((head) => head.textContent)).toEqual(['Customer', 'Total']);
    expect(cells()).toEqual(['ANA', '10 €', 'EVA', '10 €']);
    expect(says('Page 1 of 2')).toBe(true);
  });

  it('should show the error, and load again with its button', async () => {
    const { root, requests, fail, answer } = renderOrders();

    await fail();

    expect(screen.getByRole('alert').textContent).toContain('The orders could not be loaded');
    expect(says('Loading the orders')).toBe(false);
    expect(screen.queryByRole('table')).toBeNull();

    screen.getByRole('button').focus();
    click('Try again');
    await waitFor(() => expect(requests).toHaveLength(2));
    await answer(pageOf(1, 'Ana'));

    // The button is gone, and the focus must not go with it.
    expect(document.activeElement).toBe(root);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(cells()).toEqual(['ANA', '10 €']);
  });

  it('should keep the rows when loading them again fails', async () => {
    const { client, answer, requests, fail } = renderOrders();
    await answer(pageOf(1, 'Ana'));

    act(() => void client.invalidateQueries());
    await waitFor(() => expect(requests).toHaveLength(2));
    await fail();

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(cells()).toEqual(['ANA', '10 €']);
  });

  it('should show the empty list in place of the rows, without pages', async () => {
    const { answer } = renderOrders();

    await answer(pageOf(1));

    const [cell, ...others] = screen.getAllByRole('cell');
    expect([cell!.textContent, cell!.getAttribute('colspan'), others.length]).toEqual(['No orders yet', '2', 0]);
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('should keep the rows and say that it updates while another page loads', async () => {
    const { answer, last } = renderOrders();
    await answer(pageOf(1, 'Ana', 'Eva'));

    click('Next');
    await waitFor(() => expect(last().page).toBe(2));

    expect(cells()).toEqual(['ANA', '10 €', 'EVA', '10 €']);
    expect(says('Updating the orders')).toBe(true);

    await answer(pageOf(2, 'Leo'));

    expect(cells()).toEqual(['LEO', '10 €']);
    expect(says('Updating the orders')).toBe(false);
  });

  it('should keep the rows, the pages and the focus when another page fails', async () => {
    const { answer, last, fail, requests } = renderOrders();
    await answer(pageOf(1, 'Ana', 'Eva'));
    const next = screen.getByRole('button', { name: 'Next' });
    next.focus();

    click('Next');
    await waitFor(() => expect(last().page).toBe(2));
    await fail();

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(cells()).toEqual(['ANA', '10 €', 'EVA', '10 €']);
    expect(document.activeElement).toBe(next);

    click('Try again');
    await waitFor(() => expect(requests).toHaveLength(3));
    await answer(pageOf(2, 'Leo'));

    expect(screen.queryByRole('alert')).toBeNull();
    expect(cells()).toEqual(['LEO', '10 €']);
  });

  it('should not show the rows of another list when it fails', () => {
    const query = { data: undefined, error: null, isFetching: false, isPlaceholderData: false, refetch: vi.fn() };
    const tableWith = (changes: Partial<IDataTableProps<IOrder>['query']>) => (
      <DataTable
        list={{ requestedCriteria: { sorts: [] } as never, setSorts: vi.fn(), setPage: vi.fn() }}
        query={{ ...query, ...changes }}
        rowKey={(order) => order.id}
        columns={[{ id: 'customer', header: 'Customer', cell: (order) => order.customer }]}
        labels={labels}
        empty="Nothing here"
      />
    );
    const { rerender } = render(tableWith({ data: toPageViewModel(pageOf(1, 'Ana')) }));
    expect(cells()).toEqual(['Ana']);

    // `usePaginatedQuery` gives no previous page when the scope of the key changes.
    rerender(tableWith({}));
    rerender(tableWith({ error: new Error('500') }));

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(cells()).toEqual([]);
  });

  it('should sort only by a column with a field', async () => {
    const { answer, last } = renderOrders();
    await answer(pageOf(1, 'Ana'));
    expect(screen.queryByRole('button', { name: 'Total' })).toBeNull();

    click('Customer');

    await waitFor(() => expect(last().sorts).toEqual([{ field: 'customer', direction: 'asc' }]));
  });

  it('should keep the way back from an empty page that is not the first', async () => {
    const setPage = vi.fn();
    render(
      <DataTable
        list={{ requestedCriteria: { sorts: [] } as never, setSorts: vi.fn(), setPage }}
        query={{
          data: { items: [] as IOrder[], page: 3, totalPages: 2, hasPrevious: true, hasNext: false },
          error: null,
          isFetching: false,
          isPlaceholderData: false,
          refetch: vi.fn(),
        }}
        rowKey={(order) => order.id}
        columns={[{ id: 'customer', header: 'Customer', cell: (order) => order.customer }]}
        labels={labels}
        empty="Nothing here"
      />,
    );

    click('Previous');

    expect(setPage).toHaveBeenCalledWith(2);
  });

  it('should let className win over its own classes', () => {
    const { root } = renderOrders();

    expect(root.classList.contains('gap-8')).toBe(true);
    expect(root.classList.contains('gap-4')).toBe(false);
  });
});
