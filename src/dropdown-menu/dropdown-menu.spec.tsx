import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { type ComponentProps, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogTitle,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../index.js';

/** Stands for the link of a router: it takes `to`, and it does not load a page. */
function RouterLink({ to, children, onClick, ...props }: ComponentProps<'a'> & { to: string }) {
  return (
    <a
      {...props}
      href={to}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}

function OrderActions() {
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button />}>Actions</DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-64">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Order</DropdownMenuLabel>
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuLinkItem render={<RouterLink to="/orders/1" />}>Open</DropdownMenuLinkItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Print</DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => setConfirm(true)}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete the order</AlertDialogTitle>
          <AlertDialogClose render={<Button />}>Keep it</AlertDialogClose>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

const item = (name: string) => screen.getByRole('menuitem', { name });
const hasFocus = (element: () => Element) => waitFor(() => expect(document.activeElement).toBe(element()));
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
const isClosed = () => waitFor(() => expect(screen.queryByRole('menu')).toBeNull());

async function openMenu() {
  render(<OrderActions />);
  const trigger = screen.getByRole('button', { name: 'Actions' });
  trigger.focus();
  fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  const menu = await screen.findByRole('menu');
  await hasFocus(() => item('Edit'));
  return { trigger, menu };
}

afterEach(cleanup);

describe('DropdownMenu', () => {
  it('should move with the arrows', async () => {
    await openMenu();

    press('ArrowDown');
    await hasFocus(() => item('Open'));
    press('ArrowUp');
    await hasFocus(() => item('Edit'));
  });

  it('should go to the last item with End, and to the first with Home', async () => {
    await openMenu();

    press('End');
    await hasFocus(() => item('Delete'));
    press('Home');
    await hasFocus(() => item('Edit'));
  });

  it('should go to the item that starts with the typed letter', async () => {
    await openMenu();

    press('p');

    await hasFocus(() => item('Print'));
  });

  it('should close with Escape, and give the focus back to the trigger', async () => {
    const { trigger } = await openMenu();

    press('Escape');

    await isClosed();
    await hasFocus(() => trigger);
  });

  it('should keep the href of the link of a router, and close when it is pressed', async () => {
    await openMenu();
    expect(item('Open').tagName).toBe('A');
    expect(item('Open').getAttribute('href')).toBe('/orders/1');

    fireEvent.click(item('Open'));

    await isClosed();
  });

  it('should open an AlertDialog from an item, and not lose the focus', async () => {
    const { trigger } = await openMenu();

    fireEvent.click(item('Delete'));

    const dialog = await screen.findByRole('alertdialog', { name: 'Delete the order' });
    await isClosed();
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

    fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    await hasFocus(() => trigger);
  });

  it('should name the group with its label', async () => {
    await openMenu();

    expect(screen.getByRole('group', { name: 'Order' }).contains(item('Edit'))).toBe(true);
    expect(screen.getByRole('separator')).toBeTruthy();
  });

  // happy-dom has no layout, so the collision avoidance of Base UI cannot be measured here.
  it('should not be taller than the space on the screen, and scroll', async () => {
    const { menu } = await openMenu();

    expect(menu.classList.contains('max-h-(--available-height)')).toBe(true);
    expect(menu.classList.contains('overflow-y-auto')).toBe(true);
  });

  it('should let className win over its own classes', async () => {
    const { menu } = await openMenu();

    expect(menu.classList.contains('min-w-64')).toBe(true);
    expect(menu.classList.contains('min-w-40')).toBe(false);
  });

  it('should not run a disabled item', async () => {
    const onClick = vi.fn();
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem disabled onClick={onClick}>
            Archive
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    fireEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }));

    expect(onClick).not.toHaveBeenCalled();
    expect(item('Archive').getAttribute('aria-disabled')).toBe('true');
  });
});
