import { FilterFieldRegistry } from '@jsisques/ddd-kit/domain';
import { toPageViewModel } from '@jsisques/ddd-kit/presentation';
import { type IListOptions, type IListUrl, useListState } from '@jsisques/react-kit/list-state';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { type IPaginationLabels, Pagination, SortableHead } from '../src/index.js';

const options: IListOptions = { fields: new FilterFieldRegistry({ customer: [], createdAt: [] }), defaultPageSize: 20 };

const labels = {
  nav: 'Pages of orders',
  previous: 'Previous',
  next: 'Next',
  status: (page: number, totalPages: number) => `Page ${page} of ${totalPages}`,
};

let queryString: string;

/** A list with the hooks of react-kit. */
function Orders({ initial, total, page: pageLabel }: { initial: string; total: number; page?: IPaginationLabels['page'] }) {
  const [current, setCurrent] = useState(initial);
  queryString = current;
  const url: IListUrl = { queryString: current, setQueryString: setCurrent };
  const list = useListState(url, options);
  const { page = 1, pageSize = 20 } = list.criteria.pagination ?? {};
  return (
    <>
      <table>
        <thead>
          <tr>
            <SortableHead field="customer" list={list}>
              Customer
            </SortableHead>
            <SortableHead field="createdAt" list={list}>
              Date
            </SortableHead>
          </tr>
        </thead>
      </table>
      <Pagination page={toPageViewModel({ items: [], page, pageSize, total })} list={list} labels={{ ...labels, page: pageLabel }} />
    </>
  );
}

const renderOrders = (initial = '') => render(<Orders initial={initial} total={45} />);
const renderPages = (page: number, totalPages: number) =>
  render(<Orders initial={`page=${page}&pageSize=20`} total={totalPages * 20} page={(number) => `Go to page ${number}`} />);
const pagesOnScreen = () => screen.getAllByRole('listitem', { hidden: true }).map((item) => item.textContent).join(' ');
const currentPage = () => screen.getByRole('button', { current: 'page' }).textContent;
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const isDisabled = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-disabled') === 'true';
const sortOf = (name: string) => screen.getByRole('columnheader', { name }).getAttribute('aria-sort');

afterEach(cleanup);

describe('Pagination', () => {
  it('should move between the first and the last page, and no further', () => {
    renderOrders();
    expect(screen.getByRole('navigation', { name: 'Pages of orders' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Page 1 of 3');
    expect([isDisabled('Previous'), isDisabled('Next')]).toEqual([true, false]);

    click('Previous');
    expect(queryString).toBe('');

    click('Next');
    click('Next');
    expect(screen.getByRole('status').textContent).toBe('Page 3 of 3');
    expect([isDisabled('Previous'), isDisabled('Next')]).toEqual([false, true]);

    click('Next');
    expect(queryString).toBe('page=3&pageSize=20');

    click('Previous');
    expect(queryString).toBe('page=2&pageSize=20');
  });

  it('should show no page numbers without their label', () => {
    renderOrders();
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['Customer', 'Date', 'Previous', 'Next']);
  });

  it('should go to the page of a number', () => {
    renderPages(1, 20);
    expect(currentPage()).toBe('1');

    click('Go to page 20');

    expect(queryString).toBe('page=20&pageSize=20');
    expect(currentPage()).toBe('20');
    expect(screen.getByRole('status').textContent).toBe('Page 20 of 20');
  });

  it.each([
    [4, 7, '1 2 3 4 5 6 7'],
    [4, 8, '1 2 3 4 5 … 8'],
    [5, 8, '1 … 4 5 6 7 8'],
    [5, 20, '1 … 4 5 6 … 20'],
    [16, 20, '1 … 15 16 17 … 20'],
    [17, 20, '1 … 16 17 18 19 20'],
  ])('should collapse the pages far from page %i of %i', (page, totalPages, expected) => {
    renderPages(page, totalPages);
    expect(pagesOnScreen()).toBe(expected);
  });
});

describe('SortableHead', () => {
  it('should sort ascending, then descending, and then remove the sort', () => {
    renderOrders();
    expect(sortOf('Customer')).toBeNull();

    click('Customer');
    expect(queryString).toBe('sort=customer&page=1&pageSize=20');
    expect(sortOf('Customer')).toBe('ascending');

    click('Customer');
    expect(queryString).toBe('sort=-customer&page=1&pageSize=20');
    expect(sortOf('Customer')).toBe('descending');

    click('Customer');
    expect(queryString).toBe('page=1&pageSize=20');
    expect(sortOf('Customer')).toBeNull();
  });

  it('should replace the sort of another column', () => {
    renderOrders('sort=-createdAt&page=2&pageSize=20');
    expect(sortOf('Date')).toBe('descending');

    click('Customer');

    expect(queryString).toBe('sort=customer&page=1&pageSize=20');
    expect(sortOf('Date')).toBeNull();
  });
});
