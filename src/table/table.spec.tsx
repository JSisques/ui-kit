import { Criteria } from '@jsisques/ddd-kit/domain';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SortableHead, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../index.js';

const list = { requestedCriteria: new Criteria(), setSorts: () => {} };

function renderTable() {
  render(
    <Table aria-label="Orders" className="min-w-xl">
      <TableHeader>
        <TableRow>
          <SortableHead field="createdAt" list={list}>
            Date
          </SortableHead>
          <TableHead>Customer</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Monday</TableCell>
          <TableCell className="px-6">Ana</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  return screen.getByRole('table', { name: 'Orders' });
}

afterEach(cleanup);

describe('Table', () => {
  it('should be a native table, with the headers of its columns', () => {
    const table = renderTable();

    expect(within(table).getAllByRole('columnheader').map((head) => [head.textContent, head.getAttribute('scope')])).toEqual([
      ['Date', 'col'],
      ['Customer', 'col'],
    ]);
    expect(within(table).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['Monday', 'Ana']);
  });

  it('should scroll inside its own container, which the keyboard reaches', () => {
    const table = renderTable();
    const container = screen.getByRole('region', { name: 'Orders' });

    expect(table.parentElement).toBe(container);
    expect(container.classList.contains('overflow-x-auto')).toBe(true);
    container.focus();
    expect(document.activeElement).toBe(container);
  });

  it('should line up the cells with a header that sorts and with one that does not', () => {
    renderTable();
    const padding = (element: HTMLElement) => [...element.classList].filter((item) => item.startsWith('px-'));

    expect(padding(screen.getByRole('button', { name: 'Date' }))).toEqual(['px-2']);
    expect(padding(screen.getByRole('columnheader', { name: 'Date' }))).toEqual([]);
    expect(padding(screen.getByRole('columnheader', { name: 'Customer' }))).toEqual(['px-2']);
    expect(padding(screen.getByRole('cell', { name: 'Monday' }))).toEqual(['px-2']);
  });

  it('should let className win over its own classes', () => {
    const table = renderTable();
    const { classList } = screen.getByRole('cell', { name: 'Ana' });

    expect(table.classList.contains('min-w-xl')).toBe(true);
    expect(classList.contains('px-6')).toBe(true);
    expect(classList.contains('px-2')).toBe(false);
  });
});
