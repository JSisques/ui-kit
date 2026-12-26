import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { type ComponentProps, createContext, useContext } from 'react';
import { buttonVariants } from '../button/button.js';
import { cn } from '../cn.js';
import { backdropClasses, DialogClose, DialogDescription, DialogTitle, DialogTrigger } from '../dialog/dialog.js';
import { CloseIcon } from '../icons.js';

const ModalContext = createContext(true);

export interface ISheetProps extends Omit<ComponentProps<typeof BaseDialog.Root>, 'modal'> {
  /** With `false` there is no backdrop, the page behind can be used, and pressing it does not close the sheet. */
  modal?: boolean | undefined;
}

/** Holds whether the sheet is open. It has no element of its own. */
export function Sheet({ modal = true, ...props }: ISheetProps) {
  return (
    <ModalContext value={modal}>
      <BaseDialog.Root modal={modal} disablePointerDismissal={!modal} {...props} />
    </ModalContext>
  );
}

/** Opens the sheet. Give it a look with `render={<Button />}`. */
export const SheetTrigger = DialogTrigger;

/** Closes the sheet. Give it a look with `render={<Button />}`. */
export const SheetClose = DialogClose;

export const SheetTitle = DialogTitle;

export const SheetDescription = DialogDescription;

export interface ISheetContentProps extends Omit<ComponentProps<typeof BaseDialog.Popup>, 'className'> {
  /** What a screen reader says for the button with the cross. */
  closeLabel: string;
  /** Its width is `sm:max-w-md`. On a narrow screen it fills the width. */
  className?: string | undefined;
}

/** The panel at the right side. It needs a `SheetTitle` inside. */
export function SheetContent({ closeLabel, className, children, ...props }: ISheetContentProps) {
  const modal = useContext(ModalContext);

  return (
    <BaseDialog.Portal>
      {modal && <BaseDialog.Backdrop className={backdropClasses} />}
      <BaseDialog.Popup
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full flex-col gap-4 bg-popover py-6 text-popover-foreground shadow-lg transition-transform duration-200 outline-none data-ending-style:translate-x-full data-starting-style:translate-x-full motion-reduce:transition-none sm:max-w-md sm:border-l',
          className,
        )}
        {...props}
      >
        {children}
        <BaseDialog.Close aria-label={closeLabel} className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'absolute top-3 right-3')}>
          <CloseIcon />
        </BaseDialog.Close>
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

/** The title and the description, which stay in view. */
export function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex shrink-0 flex-col gap-1.5 px-6', className)} {...props} />;
}

/** The content, which scrolls between the header and the footer. */
export function SheetBody({ className, ...props }: ComponentProps<'div'>) {
  // The vertical padding is the room for the focus ring of its first and last control.
  return <div className={cn('min-h-0 flex-1 overflow-y-auto px-6 py-1', className)} {...props} />;
}

/** The actions, which stay in view. */
export function SheetFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex shrink-0 justify-end gap-2 px-6', className)} {...props} />;
}
