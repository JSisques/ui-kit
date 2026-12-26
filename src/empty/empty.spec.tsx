import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Empty } from '../index.js';

afterEach(cleanup);

describe('Empty', () => {
  it('should show only the texts of the application', () => {
    const { container } = render(<Empty title="No orders yet" description="They will appear here" />);

    expect(screen.getByText('No orders yet').tagName).toBe('P');
    expect(container.textContent).toBe('No orders yetThey will appear here');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('should hide its icon from a screen reader', () => {
    render(<Empty title="No orders yet" icon={<svg data-testid="icon" />} />);

    const wrapper = screen.getByTestId('icon').parentElement!;
    expect(wrapper.getAttribute('aria-hidden')).toBe('true');
    expect(wrapper.classList.contains('text-muted-foreground')).toBe(true);
  });

  it('should let the user use its action', () => {
    const onCreate = vi.fn();
    render(<Empty title="No orders yet" action={<button onClick={onCreate}>New order</button>} />);

    screen.getByRole('button', { name: 'New order' }).click();
    expect(onCreate).toHaveBeenCalledOnce();
  });

  it('should be a centered column with no border, also in place of the rows of a table', () => {
    render(
      <table>
        <tbody>
          <tr>
            <td colSpan={3}>
              <Empty title="Nothing matches the filters" />
            </td>
          </tr>
        </tbody>
      </table>,
    );

    const { classList } = screen.getByText('Nothing matches the filters').parentElement!;
    for (const name of ['flex', 'flex-col', 'items-center', 'text-center']) expect(classList.contains(name), name).toBe(true);
    expect([...classList].filter((name) => name.startsWith('border'))).toEqual([]);
    expect(screen.getByRole('cell').textContent).toBe('Nothing matches the filters');
  });

  it('should let className win over its own classes', () => {
    render(<Empty title="No orders yet" className="items-start py-2" />);

    const { classList } = screen.getByText('No orders yet').parentElement!;
    expect(classList.contains('items-start')).toBe(true);
    expect(classList.contains('py-2')).toBe(true);
    expect(classList.contains('items-center')).toBe(false);
    expect(classList.contains('py-8')).toBe(false);
  });
});
