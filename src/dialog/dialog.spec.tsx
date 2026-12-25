import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../index.js';

async function openDialog() {
  render(
    <Dialog>
      <DialogTrigger render={<Button />}>Delete</DialogTrigger>
      <DialogContent closeLabel="Close">
        <DialogTitle>Delete the order</DialogTitle>
        <DialogDescription>It cannot be undone</DialogDescription>
        <DialogClose render={<Button />}>Keep it</DialogClose>
      </DialogContent>
    </Dialog>,
  );
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  return screen.findByRole('dialog', { name: 'Delete the order' });
}

afterEach(cleanup);

describe('Dialog', () => {
  it('should open with its title and description', async () => {
    const dialog = await openDialog();

    expect(document.getElementById(dialog.getAttribute('aria-describedby') ?? '')?.textContent).toBe('It cannot be undone');
  });

  it.each(['Close', 'Keep it'])('should close with the button "%s"', async (name) => {
    await openDialog();

    fireEvent.click(screen.getByRole('button', { name }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('should close with Escape', async () => {
    const dialog = await openDialog();

    fireEvent.keyDown(dialog, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
