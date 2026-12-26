import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from '../index.js';

function DeleteOrder({ remove = async () => {} }: { remove?: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button />}>Delete</AlertDialogTrigger>
      <AlertDialogContent className="max-w-sm">
        <AlertDialogTitle>Delete the order</AlertDialogTitle>
        <AlertDialogDescription>It cannot be undone</AlertDialogDescription>
        <AlertDialogClose render={<Button />}>Keep it</AlertDialogClose>
        <Button onClick={() => void remove().then(() => setOpen(false))}>Yes, delete</Button>
      </AlertDialogContent>
    </AlertDialog>
  );
}

async function openDialog(remove?: () => Promise<void>) {
  render(<DeleteOrder {...(remove && { remove })} />);
  const trigger = screen.getByRole('button', { name: 'Delete' });
  trigger.focus();
  fireEvent.click(trigger);
  return { trigger, dialog: await screen.findByRole('alertdialog', { name: 'Delete the order' }) };
}

const isClosed = () => waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());

afterEach(cleanup);

describe('AlertDialog', () => {
  it('should have its title and description, and no button of its own', async () => {
    const { dialog } = await openDialog();

    expect(document.getElementById(dialog.getAttribute('aria-describedby') ?? '')?.textContent).toBe('It cannot be undone');
    expect([...dialog.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Keep it', 'Yes, delete']);
  });

  it('should stay open with a click outside', async () => {
    const { dialog } = await openDialog();
    const backdrop = document.querySelector('.bg-black\\/50')!;

    fireEvent.pointerDown(backdrop);
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

    expect(screen.queryByRole('alertdialog')).toBe(dialog);
  });

  it('should close with Escape without confirming, and give the focus back', async () => {
    const remove = vi.fn(async () => {});
    const { dialog, trigger } = await openDialog(remove);

    fireEvent.keyDown(dialog, { key: 'Escape' });

    await isClosed();
    expect(remove).not.toHaveBeenCalled();
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it('should close with its close button', async () => {
    await openDialog();

    fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));

    await isClosed();
  });

  it('should stay open while the action runs, and close when it ends', async () => {
    let end!: () => void;
    const { dialog } = await openDialog(() => new Promise((resolve) => (end = resolve)));

    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));
    await act(async () => {});
    expect(screen.queryByRole('alertdialog')).toBe(dialog);

    await act(async () => end());
    await isClosed();
  });

  it('should let className win over its own classes', async () => {
    const { dialog } = await openDialog();

    expect(dialog.classList.contains('max-w-sm')).toBe(true);
    expect(dialog.classList.contains('max-w-lg')).toBe(false);
  });
});
