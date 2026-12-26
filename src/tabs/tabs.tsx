import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { ComponentProps } from 'react';
import { cn } from '../cn.js';

export interface ITabsProps extends Omit<ComponentProps<typeof BaseTabs.Root>, 'className' | 'orientation'> {
  className?: string | undefined;
}

/**
 * Splits a page in sections, not controlled with `defaultValue` or controlled with `value` and `onValueChange`.
 * Sections with their own page are links, not tabs.
 */
export function Tabs({ className, ...props }: ITabsProps) {
  // `min-w-0` lets the list scroll inside a flex parent instead of widening it.
  return <BaseTabs.Root className={cn('flex min-w-0 flex-col gap-4', className)} {...props} />;
}

export interface ITabsListProps extends Omit<ComponentProps<typeof BaseTabs.List>, 'className'> {
  className?: string | undefined;
}

/** The row of tabs. It scrolls when they do not fit. Name it with `aria-label`. */
export function TabsList({ className, ...props }: ITabsListProps) {
  return <BaseTabs.List className={cn('flex gap-1 overflow-x-auto border-b', className)} {...props} />;
}

export interface ITabProps extends Omit<ComponentProps<typeof BaseTabs.Tab>, 'className'> {
  className?: string | undefined;
}

export function Tab({ className, ...props }: ITabProps) {
  return (
    <BaseTabs.Tab
      className={cn(
        // The ring is inside, because the list that scrolls cuts what is outside.
        // The selected one has a line, not only another color. The weight does not change, so nothing moves.
        'shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:border-primary data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export interface ITabsPanelProps extends Omit<ComponentProps<typeof BaseTabs.Panel>, 'className'> {
  className?: string | undefined;
}

/** What the tab with the same `value` shows. */
export function TabsPanel({ className, ...props }: ITabsPanelProps) {
  return <BaseTabs.Panel className={cn('rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring', className)} {...props} />;
}
