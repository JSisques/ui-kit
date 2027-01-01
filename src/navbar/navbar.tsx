import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { type ComponentProps, createContext, type ReactNode, useContext, useState } from 'react';
import { Button, type IButtonProps } from '../button/button.js';
import { cn } from '../cn.js';
import { MenuIcon } from '../icons.js';
import { Sheet, SheetBody, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '../sheet/sheet.js';

const CloseMenuContext = createContext(() => {});

export interface INavbarLabels {
  /** The name of the links, and the title of the menu. */
  nav: string;
  /** What a screen reader says for the button that opens the menu. */
  open: string;
  /** What a screen reader says for the button that closes the menu. */
  close: string;
}

export interface INavbarProps extends Omit<ComponentProps<'header'>, 'children'> {
  /** The name or the logo of the application, which is always in view. */
  brand: ReactNode;
  /** Each one is a `NavbarLink`. */
  links?: ReactNode;
  /** The controls at the end, such as the one of the theme. */
  actions?: ReactNode;
  labels: INavbarLabels;
}

/** The header of an application. On a narrow screen its links and actions are in a menu. */
export function Navbar({ brand, links, actions, labels, className, ...props }: INavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className={cn('sticky top-0 z-40 border-b bg-background', className)} {...props}>
      <div className="flex min-h-14 items-center gap-4 px-4 py-2">
        <div className="mr-auto text-lg font-semibold md:mr-0">{brand}</div>
        {links && (
          <nav aria-label={labels.nav} className="hidden flex-wrap gap-1 md:flex">
            {links}
          </nav>
        )}
        {actions && <div className="ml-auto hidden items-center gap-2 md:flex">{actions}</div>}
        {(links || actions) && (
          // The row is outside: a dialog of its actions would be a nested one, which has no backdrop.
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="-mr-2 size-11 md:hidden" />} aria-label={labels.open}>
              <MenuIcon />
            </SheetTrigger>
            <SheetContent closeLabel={labels.close}>
              <CloseMenuContext value={() => setOpen(false)}>
                <SheetHeader>
                  <SheetTitle>{labels.nav}</SheetTitle>
                </SheetHeader>
                <SheetBody className="px-3">
                  {links && (
                    <nav aria-label={labels.nav} className="flex flex-col gap-1">
                      {links}
                    </nav>
                  )}
                </SheetBody>
                {actions && <SheetFooter className="flex-wrap items-center border-t pt-4">{actions}</SheetFooter>}
              </CloseMenuContext>
            </SheetContent>
          </Sheet>
        )}
      </div>
    </header>
  );
}

export interface INavbarLinkProps extends Omit<useRender.ComponentProps<'a'>, 'className'> {
  className?: string | undefined;
}

/** A link of the navbar. Pass the one of a router with `render`. The one of the current page needs `aria-current`. */
export function NavbarLink({ render, className, ...props }: INavbarLinkProps) {
  // A router does not load a new page, so the menu would stay open.
  const closeMenu = useContext(CloseMenuContext);

  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: cn(
          'flex min-h-11 items-center gap-2 rounded-md px-3 font-medium text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current]:bg-secondary aria-[current]:text-secondary-foreground md:min-h-9 md:text-sm',
          className,
        ),
        onClick: closeMenu,
      },
      props,
    ),
  });
}

/** A button that also closes the menu, such as the one to sign out. */
export function NavbarAction({ onClick, ...props }: IButtonProps) {
  const closeMenu = useContext(CloseMenuContext);

  return (
    <Button
      onClick={(event) => {
        onClick?.(event);
        closeMenu();
      }}
      {...props}
    />
  );
}
