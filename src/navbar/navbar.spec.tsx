import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  type INavbarProps,
  Navbar,
  NavbarAction,
  NavbarLink,
} from '../index.js';

const signOut = vi.fn();
const navigate = vi.fn();

/** Like the link of a router, which does not load a new page. */
function RouterLink({ to, onClick, children, ...props }: ComponentProps<'a'> & { to: string }) {
  return (
    <a
      {...props}
      href={to}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

function renderNavbar(props: Partial<INavbarProps> = {}) {
  render(
    <Navbar
      brand={<a href="/">Atalaya</a>}
      links={
        <>
          <NavbarLink render={<RouterLink to="/" />}>Board</NavbarLink>
          <NavbarLink href="/repositories" aria-current="page">
            Repositories
          </NavbarLink>
        </>
      }
      actions={
        <>
          <Button>Theme</Button>
          <NavbarAction variant="outline" onClick={signOut}>
            Sign out
          </NavbarAction>
        </>
      }
      labels={{ nav: 'Main', open: 'Open the menu', close: 'Close the menu' }}
      {...props}
    />,
  );
}

const queryMenuButton = () => screen.queryByRole('button', { name: 'Open the menu' });

async function openMenu() {
  const button = screen.getByRole('button', { name: 'Open the menu' });
  act(() => button.focus());
  fireEvent.click(button);
  return within(await screen.findByRole('dialog', { name: 'Main' }));
}

const expectClosed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Navbar', () => {
  it('should be a header with the name, a named list of links and the actions', () => {
    renderNavbar();
    const header = within(screen.getByRole('banner'));
    const nav = within(header.getByRole('navigation', { name: 'Main' }));

    expect(header.getByRole('link', { name: 'Atalaya' })).not.toBeNull();
    expect(nav.getAllByRole('link').map((link) => link.textContent)).toEqual(['Board', 'Repositories']);
    expect(header.getByRole('button', { name: 'Sign out' })).not.toBeNull();
  });

  it('should show either the row or the button of the menu, by the width of the screen', () => {
    renderNavbar();
    const row = [screen.getByRole('navigation'), screen.getByRole('button', { name: 'Sign out' }).parentElement as Element];

    for (const element of row) {
      expect([...element.classList]).toEqual(expect.arrayContaining(['hidden', 'md:flex']));
    }
    expect(queryMenuButton()?.classList).toContain('md:hidden');
  });

  it('should have the links and the actions in the menu', async () => {
    renderNavbar();
    const menu = await openMenu();

    expect(within(menu.getByRole('navigation', { name: 'Main' })).getAllByRole('link')).toHaveLength(2);
    expect(menu.getByRole('button', { name: 'Sign out' })).not.toBeNull();
  });

  it('should have a menu with only actions, and none without links and actions', async () => {
    renderNavbar({ links: undefined });
    const menu = await openMenu();
    expect(menu.queryByRole('navigation')).toBeNull();
    expect(menu.getByRole('button', { name: 'Sign out' })).not.toBeNull();
    cleanup();

    renderNavbar({ links: undefined, actions: undefined });
    expect(queryMenuButton()).toBeNull();
  });

  it('should close the menu when a link is followed', async () => {
    renderNavbar();
    const menu = await openMenu();

    fireEvent.click(menu.getByRole('link', { name: 'Board' }));

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/');
    await expectClosed();
  });

  it('should close the menu with a NavbarAction, and not with another control', async () => {
    renderNavbar();
    const menu = await openMenu();

    fireEvent.click(menu.getByRole('button', { name: 'Theme' }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(screen.queryByRole('dialog')).not.toBeNull();

    fireEvent.click(menu.getByRole('button', { name: 'Sign out' }));
    expect(signOut).toHaveBeenCalledOnce();
    await expectClosed();
  });

  it('should close the menu with its button', async () => {
    renderNavbar();
    const menu = await openMenu();

    fireEvent.click(menu.getByRole('button', { name: 'Close the menu' }));

    await expectClosed();
  });

  it('should close the menu with Escape and give the focus back', async () => {
    renderNavbar();
    await openMenu();

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    await expectClosed();
    await waitFor(() => expect(document.activeElement).toBe(queryMenuButton()));
  });

  it('should keep the backdrop of a dialog that an action of the row opens', async () => {
    renderNavbar({
      actions: (
        <Dialog>
          <DialogTrigger>Profile</DialogTrigger>
          <DialogContent closeLabel="Close">
            <DialogTitle>Your profile</DialogTitle>
          </DialogContent>
        </Dialog>
      ),
    });

    fireEvent.click(screen.getByRole('button', { name: 'Profile' }));
    await screen.findByRole('dialog', { name: 'Your profile' });

    expect(document.querySelector('.bg-black\\/50')).not.toBeNull();
  });

  it('should stay at the top, unless className changes it', () => {
    renderNavbar();
    expect(screen.getByRole('banner').classList).toContain('sticky');
    cleanup();

    renderNavbar({ className: 'static' });
    expect(screen.getByRole('banner').classList).toContain('static');
    expect(screen.getByRole('banner').classList).not.toContain('sticky');
  });
});

describe('NavbarLink', () => {
  it('should keep its classes and aria-current in the link of a router', () => {
    render(
      <NavbarLink className="px-6" render={<RouterLink to="/" aria-current="page" />}>
        Board
      </NavbarLink>,
    );
    const link = screen.getByRole('link', { name: 'Board', current: 'page' });

    expect(link.getAttribute('href')).toBe('/');
    expect([...link.classList]).toEqual(expect.arrayContaining(['min-h-11', 'aria-[current]:bg-secondary', 'px-6']));
    expect(link.classList).not.toContain('px-3');
  });
});
