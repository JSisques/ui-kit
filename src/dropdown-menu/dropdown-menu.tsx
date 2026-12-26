import { Menu as BaseMenu } from '@base-ui/react/menu';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../cn.js';

/** Holds whether the menu is open. It has no element of its own. */
export const DropdownMenu = BaseMenu.Root;

/** Opens the menu. Give it a look with `render={<Button />}`. */
export const DropdownMenuTrigger = BaseMenu.Trigger;

/** Items that belong together. Name them with a `DropdownMenuLabel`. */
export const DropdownMenuGroup = BaseMenu.Group;

// `SelectMenu` shares these two. They are not public.
export const popupClasses =
  'max-h-(--available-height) min-w-40 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md transition-opacity outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none';

export const itemVariants = cva(
  'flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        // Red text on the accent color has too little contrast, so the highlight is the red one.
        destructive: 'text-destructive data-highlighted:bg-destructive data-highlighted:text-destructive-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

type TWithClassName<TProps> = Omit<TProps, 'className'> & { className?: string | undefined };

/** The list of items. It moves to another side when there is no room on the screen. */
export function DropdownMenuContent({ className, ...props }: TWithClassName<ComponentProps<typeof BaseMenu.Popup>>) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner className="z-50 outline-none" sideOffset={4}>
        <BaseMenu.Popup
          className={cn(popupClasses, className)}
          {...props}
        />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export interface IDropdownMenuItemProps extends TWithClassName<ComponentProps<typeof BaseMenu.Item>> {
  /** `destructive` for what cannot be undone. */
  variant?: VariantProps<typeof itemVariants>['variant'] | undefined;
}

export function DropdownMenuItem({ variant, className, ...props }: IDropdownMenuItemProps) {
  return <BaseMenu.Item className={cn(itemVariants({ variant }), className)} {...props} />;
}

/** An item that goes to another page. Pass the link of a router with `render`. */
export function DropdownMenuLinkItem({ className, ...props }: TWithClassName<ComponentProps<typeof BaseMenu.LinkItem>>) {
  // A router does not load a new page, so the menu would stay open.
  return <BaseMenu.LinkItem closeOnClick className={cn(itemVariants(), className)} {...props} />;
}

export function DropdownMenuSeparator({ className, ...props }: TWithClassName<ComponentProps<typeof BaseMenu.Separator>>) {
  return <BaseMenu.Separator className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />;
}

export function DropdownMenuLabel({ className, ...props }: TWithClassName<ComponentProps<typeof BaseMenu.GroupLabel>>) {
  return <BaseMenu.GroupLabel className={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', className)} {...props} />;
}
