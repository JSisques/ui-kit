import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ComponentProps } from 'react';
import { buttonVariants } from '../button/button.js';
import { cn } from '../cn.js';
import { CloseIcon } from '../icons.js';

/** Holds whether the dialog is open. It has no element of its own. */
export const Dialog = BaseDialog.Root;

/** Opens the dialog. Give it a look with `render={<Button />}`. */
export const DialogTrigger = BaseDialog.Trigger;

/** Closes the dialog. Give it a look with `render={<Button />}`. */
export const DialogClose = BaseDialog.Close;

/** The look of the backdrop, which `Sheet` shares. It is not public. */
export const backdropClasses =
  'fixed inset-0 z-50 bg-black/50 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none';

interface IDialogWindowProps extends Omit<ComponentProps<typeof BaseDialog.Popup>, 'className'> {
  className?: string | undefined;
}

/** The window that `DialogContent` and `AlertDialogContent` share. */
export function DialogWindow({ className, ...props }: IDialogWindowProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={backdropClasses} />
      <BaseDialog.Popup
        className={cn(
          'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-xl border bg-popover p-6 text-popover-foreground shadow-lg transition-opacity outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none',
          className,
        )}
        {...props}
      />
    </BaseDialog.Portal>
  );
}

export interface IDialogContentProps extends IDialogWindowProps {
  /** What a screen reader says for the button with the cross. */
  closeLabel: string;
}

/** The window of the dialog. It needs a `DialogTitle` inside. */
export function DialogContent({ closeLabel, children, ...props }: IDialogContentProps) {
  return (
    <DialogWindow {...props}>
      {children}
      <BaseDialog.Close aria-label={closeLabel} className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'absolute top-3 right-3')}>
        <CloseIcon />
      </BaseDialog.Close>
    </DialogWindow>
  );
}

export function DialogTitle({ className, ...props }: Omit<ComponentProps<typeof BaseDialog.Title>, 'className'> & { className?: string | undefined }) {
  return <BaseDialog.Title className={cn('pr-10 text-lg leading-snug font-semibold', className)} {...props} />;
}

export function DialogDescription({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseDialog.Description>, 'className'> & { className?: string | undefined }) {
  return <BaseDialog.Description className={cn('text-sm text-muted-foreground', className)} {...props} />;
}
