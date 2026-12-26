import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Button,
  type ISheetProps,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../index.js';

const onOutsideClick = vi.fn();

async function openSheet(props: Partial<ISheetProps> = {}, className?: string) {
  render(
    <>
      <Sheet {...props}>
        <SheetTrigger render={<Button />}>Open</SheetTrigger>
        <SheetContent closeLabel="Close" className={className}>
          <SheetHeader>
            <SheetTitle>Order 1</SheetTitle>
            <SheetDescription>From yesterday</SheetDescription>
          </SheetHeader>
          <SheetBody>The lines</SheetBody>
          <SheetFooter>
            <SheetClose render={<Button />}>Done</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <button type="button" onClick={onOutsideClick}>
        Another order
      </button>
    </>,
  );
  const trigger = screen.getByRole('button', { name: 'Open' });
  act(() => trigger.focus());
  fireEvent.click(trigger);
  const sheet = await screen.findByRole('dialog', { name: 'Order 1' });
  // Base UI listens for a press outside only after the one that opened it has ended.
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
  return sheet;
}

function press(element: Element) {
  fireEvent.pointerDown(element, { button: 0, pointerType: 'mouse' });
  fireEvent.mouseDown(element, { button: 0 });
  fireEvent.pointerUp(element, { button: 0, pointerType: 'mouse' });
  fireEvent.mouseUp(element, { button: 0 });
  fireEvent.click(element, { button: 0 });
}

const backdrop = () => document.querySelector('.bg-black\\/50');

afterEach(() => {
  cleanup();
  onOutsideClick.mockClear();
});

describe('Sheet', () => {
  it('should open with its title and description', async () => {
    const sheet = await openSheet();

    expect(document.getElementById(sheet.getAttribute('aria-describedby') ?? '')?.textContent).toBe('From yesterday');
  });

  it('should have a backdrop that closes it when it is modal', async () => {
    await openSheet();

    press(backdrop() as Element);

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('should leave the page usable, and stay open, when it is not modal', async () => {
    await openSheet({ modal: false });

    expect(backdrop()).toBeNull();
    // `getByRole` does not find what is hidden from a screen reader.
    press(screen.getByRole('button', { name: 'Another order' }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

    expect(onOutsideClick).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeNull();
  });

  it.each([true, false])('should close with Escape and give the focus back, with modal %s', async (modal) => {
    const sheet = await openSheet({ modal });

    fireEvent.keyDown(sheet, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' })));
  });

  it.each(['Close', 'Done'])('should close with the button "%s"', async (name) => {
    await openSheet();

    fireEvent.click(screen.getByRole('button', { name }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('should let className change its width', async () => {
    const sheet = await openSheet({}, 'sm:max-w-2xl');

    expect(sheet.classList).toContain('sm:max-w-2xl');
    expect(sheet.classList).not.toContain('sm:max-w-md');
  });

  it('should scroll the body and not the sheet', async () => {
    const sheet = await openSheet();

    expect(screen.getByText('The lines').classList).toContain('overflow-y-auto');
    expect(sheet.className).not.toContain('overflow');
  });
});
