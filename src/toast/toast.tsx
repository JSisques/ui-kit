import { Toast as BaseToast } from '@base-ui/react/toast';
import { useCallback, type ReactNode } from 'react';
import { buttonVariants } from '../button/button.js';
import { cn } from '../cn.js';
import { CloseIcon } from '../icons.js';

// The variant is an edge and not a background: the text keeps the contrast of the popover colors.
const variantClasses = {
  neutral: '',
  success: 'border-l-4 border-l-success',
  warning: 'border-l-4 border-l-warning',
  destructive: 'border-l-4 border-l-destructive',
};

export type ToastVariant = keyof typeof variantClasses;

export interface IToast {
  title: ReactNode;
  description?: ReactNode | undefined;
  variant?: ToastVariant | undefined;
  /** A button, such as one that undoes what the toast tells. Pressing it also closes the toast. */
  action?: { label: ReactNode; onClick: () => void } | undefined;
}

export interface IToastProviderProps {
  children: ReactNode;
  /** The name a screen reader says for the region of the toasts. */
  label: string;
  /** What a screen reader says for the button with the cross. */
  closeLabel: string;
  /** The classes of each toast. */
  className?: string | undefined;
  /** The classes of the region of the toasts, such as `bottom-20 sm:bottom-3` to leave room for a bar. */
  regionClassName?: string | undefined;
}

function Toasts({ label, closeLabel, className, regionClassName }: Omit<IToastProviderProps, 'children'>) {
  const { toasts } = BaseToast.useToastManager();

  return (
    <BaseToast.Portal>
      {/* As tall as the room for the toasts, so their maximum height follows any `bottom` of the application. */}
      <div className={cn('pointer-events-none fixed top-3 right-3 bottom-3 z-60 flex w-[calc(100%-1.5rem)] max-w-sm flex-col justify-end', regionClassName)}>
        {/* No padding while empty, so it covers nothing of the page. */}
        <BaseToast.Viewport
          aria-label={label}
          className="pointer-events-auto flex max-h-full flex-col gap-2 overflow-y-auto rounded-xl p-1 outline-none empty:p-0 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {toasts.map((toast) => (
            <BaseToast.Root
              key={toast.id}
              toast={toast}
              // A swipe would take the touch gesture that scrolls the list.
              swipeDirection={[]}
              className={cn(
                'flex items-start gap-3 rounded-lg border bg-popover p-4 text-popover-foreground shadow-lg transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-ring data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none',
                variantClasses[toast.type as ToastVariant],
                className,
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm wrap-break-word">
                <BaseToast.Title className="font-semibold" />
                <BaseToast.Description className="text-muted-foreground" />
                {/* It renders nothing in a toast without an action. */}
                <BaseToast.Action className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'mt-2 self-start')} />
              </div>
              {/* Base UI hides it from a screen reader until the pointer or the focus is on the toasts. */}
              <BaseToast.Close aria-hidden={false} aria-label={closeLabel} className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), '-mt-2 -mr-2')}>
                <CloseIcon />
              </BaseToast.Close>
            </BaseToast.Root>
          ))}
        </BaseToast.Viewport>
      </div>
    </BaseToast.Portal>
  );
}

/** Shows the toasts of the application. Put it once, at the root. */
export function ToastProvider({ children, ...props }: IToastProviderProps) {
  return (
    // No limit: Base UI makes the toasts over it inert, and they could not be read.
    <BaseToast.Provider limit={Number.POSITIVE_INFINITY}>
      {children}
      <Toasts {...props} />
    </BaseToast.Provider>
  );
}

/** Gives the function that shows a toast. It needs a `ToastProvider` above. */
export function useToast() {
  const { add, close } = BaseToast.useToastManager();

  return useCallback(
    ({ title, description, variant = 'neutral', action }: IToast) => {
      const id = add({
        title,
        description,
        type: variant,
        // A high priority interrupts the screen reader.
        priority: variant === 'destructive' ? 'high' : 'low',
        actionProps: action && {
          children: action.label,
          onClick: () => {
            action.onClick();
            close(id);
          },
        },
      });
    },
    [add, close],
  );
}
