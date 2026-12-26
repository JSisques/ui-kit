import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type IToast, type IToastProviderProps, ToastProvider, useToast } from '../index.js';

function Trigger({ toasts }: { toasts: IToast[] }) {
  const showToast = useToast();
  return (
    <button type="button" onClick={() => toasts.forEach(showToast)}>
      Show
    </button>
  );
}

async function wait(milliseconds = 0) {
  await act(() => vi.advanceTimersByTimeAsync(milliseconds));
}

async function show(toasts: IToast[], props: Partial<IToastProviderProps> = {}) {
  render(
    <ToastProvider label="Messages" closeLabel="Dismiss" {...props}>
      <Trigger toasts={toasts} />
    </ToastProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Show' }));
  await wait();
}

// A closed toast leaves the page on the next animation frame.
const waitForRemoval = () => wait(100);

const region = () => screen.getByRole('region', { name: 'Messages' });
const toast = (name: string) => screen.queryByRole('dialog', { name });

beforeEach(() => void vi.useFakeTimers());

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Toast', () => {
  it.each(['neutral', 'success', 'warning', 'destructive'] as const)('should show the title and description of a %s toast', async (variant) => {
    await show([{ title: 'Order sent', description: 'We wrote to you', variant }]);

    const shown = within(region()).getByRole(variant === 'destructive' ? 'alertdialog' : 'dialog', { hidden: true });
    expect(within(shown).getByText('Order sent')).toBeDefined();
    expect(within(shown).getByText('We wrote to you')).toBeDefined();
    expect(shown.getAttribute('data-type')).toBe(variant);
  });

  it('should be neutral without a variant', async () => {
    await show([{ title: 'Saved' }]);

    expect(toast('Saved')?.getAttribute('data-type')).toBe('neutral');
  });

  it('should announce a toast in a live region with the label of the application', async () => {
    await show([{ title: 'Saved' }]);

    expect(region().getAttribute('aria-live')).toBe('polite');
    expect(within(region()).getByText('Saved')).toBeDefined();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('should announce a destructive toast as an alert', async () => {
    await show([{ title: 'Not sent', description: 'Try again', variant: 'destructive' }]);

    expect(screen.getByRole('alert').textContent).toBe('Not sentTry again');
  });

  it.each(['neutral', 'destructive'] as const)('should let the keyboard reach and close a %s toast', async (variant) => {
    await show([{ title: 'Saved', variant }]);

    fireEvent.keyDown(document.body, { key: 'F6' });
    expect(document.activeElement).toBe(region());

    const close = screen.getByRole('button', { name: 'Dismiss' });
    act(() => close.focus());
    fireEvent.click(close);
    await waitForRemoval();

    expect(screen.queryByText('Saved')).toBeNull();
  });

  it('should close the focused toast with Escape', async () => {
    await show([{ title: 'Saved' }]);

    act(() => toast('Saved')?.focus());
    fireEvent.keyDown(toast('Saved') as HTMLElement, { key: 'Escape' });
    await waitForRemoval();

    expect(toast('Saved')).toBeNull();
  });

  it('should close after its time', async () => {
    await show([{ title: 'Saved' }]);

    await wait(4900);
    expect(toast('Saved')).not.toBeNull();
    await wait(200);
    expect(toast('Saved')).toBeNull();
  });

  it('should not close while the pointer is over it', async () => {
    await show([{ title: 'Saved' }]);

    fireEvent.mouseOver(toast('Saved') as HTMLElement);
    await wait(60_000);
    expect(toast('Saved')).not.toBeNull();

    fireEvent.mouseOut(toast('Saved') as HTMLElement, { relatedTarget: document.body });
    await wait(5100);
    expect(toast('Saved')).toBeNull();
  });

  it('should not close while it has the focus', async () => {
    await show([{ title: 'Saved' }]);

    fireEvent.keyDown(document.body, { key: 'F6' });
    act(() => toast('Saved')?.focus());
    await wait(60_000);
    expect(toast('Saved')).not.toBeNull();

    act(() => screen.getByRole('button', { name: 'Show' }).focus());
    await wait(5100);
    expect(toast('Saved')).toBeNull();
  });

  it('should let all of several toasts be read and closed', async () => {
    await show(['One', 'Two', 'Three', 'Four'].map((title) => ({ title })));

    for (const title of ['One', 'Two', 'Three', 'Four']) {
      expect(toast(title)?.hasAttribute('inert')).toBe(false);
      expect(toast(title)?.hasAttribute('data-limited')).toBe(false);
    }
    // Without the focus or the pointer, a screen reader still finds every button.
    expect(screen.getAllByRole('button', { name: 'Dismiss' })).toHaveLength(4);
  });

  it.each(['neutral', 'destructive'] as const)('should run the action of a %s toast and close it', async (variant) => {
    const onClick = vi.fn();
    await show([{ title: 'Closed', variant, action: { label: 'Undo', onClick } }, { title: 'Other' }]);

    // Until then, Base UI hides a destructive toast, which it announces apart.
    fireEvent.keyDown(document.body, { key: 'F6' });
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitForRemoval();

    expect(onClick).toHaveBeenCalledExactlyOnceWith();
    expect(toast('Closed')).toBeNull();
    expect(toast('Other')).not.toBeNull();
  });

  it('should not close while its action has the focus', async () => {
    await show([{ title: 'Closed', action: { label: 'Undo', onClick: () => {} } }]);

    fireEvent.keyDown(document.body, { key: 'F6' });
    const action = screen.getByRole('button', { name: 'Undo' });
    act(() => action.focus());
    await wait(60_000);

    expect(document.activeElement).toBe(action);
    expect(action.tabIndex).toBe(0);
  });

  it('should have only the button that closes it without an action', async () => {
    await show([{ title: 'Saved' }]);

    expect(within(toast('Saved') as HTMLElement).getAllByRole('button')).toHaveLength(1);
  });

  it('should let className win over its own classes', async () => {
    await show([{ title: 'Saved' }], { className: 'bg-card' });

    expect(toast('Saved')?.classList).toContain('bg-card');
    expect(toast('Saved')?.classList).not.toContain('bg-popover');
  });

  it('should let regionClassName win over the classes of the region, and leave each toast as it is', async () => {
    await show([{ title: 'Saved' }], { regionClassName: 'bottom-20 sm:bottom-3' });

    const place = region().parentElement as HTMLElement;
    expect(place.classList).toContain('bottom-20');
    expect(place.classList).toContain('sm:bottom-3');
    expect(place.classList).not.toContain('bottom-3');
    expect(toast('Saved')?.classList).not.toContain('bottom-20');
  });

  it('should be at the bottom right without regionClassName', async () => {
    await show([{ title: 'Saved' }]);

    for (const name of ['fixed', 'right-3', 'bottom-3']) expect(region().parentElement?.classList).toContain(name);
  });

  it('should keep the same showToast while toasts come and go', async () => {
    const seen = new Set<unknown>();
    function Spy() {
      seen.add(useToast());
      return null;
    }
    render(
      <ToastProvider label="Messages" closeLabel="Dismiss">
        <Spy />
        <Trigger toasts={[{ title: 'Saved' }]} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    await wait(6000);

    expect(seen.size).toBe(1);
  });
});
