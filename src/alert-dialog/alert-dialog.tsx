import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog';
import type { ComponentProps } from 'react';
import { cn } from '../cn.js';
import { DialogTitle, DialogWindow } from '../dialog/dialog.js';

/** Holds whether the dialog is open. A click outside does not close it, and Escape does. */
export const AlertDialog = BaseAlertDialog.Root;

/** Opens the dialog. Give it a look with `render={<Button />}`. */
export const AlertDialogTrigger = BaseAlertDialog.Trigger;

/** Closes the dialog without confirming. Give it a look with `render={<Button />}`. */
export const AlertDialogClose = BaseAlertDialog.Close;

/** The window of the dialog. It needs an `AlertDialogTitle`, and the buttons that answer it. */
export const AlertDialogContent = DialogWindow;

export function AlertDialogTitle({ className, ...props }: ComponentProps<typeof DialogTitle>) {
  // There is no cross to leave room for.
  return <DialogTitle className={cn('pr-0', className)} {...props} />;
}

export { DialogDescription as AlertDialogDescription } from '../dialog/dialog.js';
