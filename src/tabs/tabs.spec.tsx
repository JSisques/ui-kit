import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Tab, Tabs, TabsList, TabsPanel } from '../index.js';

afterEach(cleanup);

function OrderTabs(props: ComponentProps<typeof Tabs>) {
  return (
    <Tabs {...props}>
      <TabsList aria-label="Order">
        <Tab value="lines">Lines</Tab>
        <Tab value="payments">Payments</Tab>
        <Tab value="history">History</Tab>
      </TabsList>
      <TabsPanel value="lines">The lines</TabsPanel>
      <TabsPanel value="payments">The payments</TabsPanel>
      <TabsPanel value="history">The history</TabsPanel>
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole('tab', { name });
// The panel that leaves stays inert until its transition ends.
const selected = () => [
  screen.getByRole('tab', { selected: true }).textContent,
  ...screen.getAllByRole('tabpanel').flatMap((panel) => (panel.hasAttribute('inert') ? [] : [panel.textContent])),
];
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
const focused = (name: string) => waitFor(() => expect(document.activeElement).toBe(tab(name)));

describe('Tabs', () => {
  it('should move between the tabs with the arrows, Home and End, without selecting them', async () => {
    render(<OrderTabs />);
    act(() => tab('Lines').focus());

    press('ArrowRight');
    await focused('Payments');
    press('End');
    await focused('History');
    press('ArrowRight');
    await focused('Lines');
    press('ArrowLeft');
    await focused('History');
    press('Home');
    await focused('Lines');
    press('ArrowRight');
    await focused('Payments');

    expect(selected()).toEqual(['Lines', 'The lines']);
  });

  it('should work not controlled, starting with the first tab or with defaultValue', () => {
    const { unmount } = render(<OrderTabs />);
    expect(selected()).toEqual(['Lines', 'The lines']);
    fireEvent.click(tab('Payments'));
    expect(selected()).toEqual(['Payments', 'The payments']);
    unmount();

    render(<OrderTabs defaultValue="history" />);
    expect(selected()).toEqual(['History', 'The history']);
  });

  it('should work controlled, showing the value it is given', () => {
    const onValueChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState('payments');
      return (
        <>
          <OrderTabs
            value={value}
            onValueChange={(next) => {
              onValueChange(next);
              setValue(next);
            }}
          />
          <button onClick={() => setValue('history')}>Back</button>
        </>
      );
    }
    render(<Controlled />);
    expect(selected()).toEqual(['Payments', 'The payments']);

    fireEvent.click(tab('Lines'));
    expect(onValueChange).toHaveBeenCalledWith('lines');
    expect(selected()).toEqual(['Lines', 'The lines']);

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(selected()).toEqual(['History', 'The history']);
  });

  it('should scroll the list, with tabs that do not shrink, wrap or get their ring cut', () => {
    render(<OrderTabs />);

    expect(screen.getByRole('tablist').classList.contains('overflow-x-auto')).toBe(true);
    expect(screen.getByRole('tablist').parentElement!.classList.contains('min-w-0')).toBe(true);
    for (const name of ['shrink-0', 'whitespace-nowrap', 'focus-visible:ring-inset']) {
      expect(tab('Lines').classList.contains(name)).toBe(true);
    }
  });

  it('should mark the selected tab with a line under it, and keep the weight of the text', () => {
    render(<OrderTabs />);
    const { classList } = tab('Lines');

    expect(tab('Lines').hasAttribute('data-active')).toBe(true);
    expect(tab('Payments').hasAttribute('data-active')).toBe(false);
    for (const name of ['border-b-2', 'border-transparent', 'data-active:border-primary', 'font-medium']) {
      expect(classList.contains(name)).toBe(true);
    }
    expect([...classList].some((name) => name.startsWith('data-active:font-'))).toBe(false);
  });

  it('should let className win over the classes of every part', () => {
    render(
      <Tabs className="gap-8">
        <TabsList className="gap-6">
          <Tab value={0} className="px-8">
            Lines
          </Tab>
        </TabsList>
        <TabsPanel value={0} className="rounded-none">
          The lines
        </TabsPanel>
      </Tabs>,
    );
    const list = screen.getByRole('tablist');
    const wins = (element: Element, own: string, other: string) =>
      expect([element.classList.contains(own), element.classList.contains(other)]).toEqual([true, false]);

    wins(list.parentElement!, 'gap-8', 'gap-4');
    wins(list, 'gap-6', 'gap-1');
    wins(tab('Lines'), 'px-8', 'px-3');
    wins(screen.getByRole('tabpanel'), 'rounded-none', 'rounded-md');
  });
});
