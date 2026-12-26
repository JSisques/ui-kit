import type { ComponentProps } from 'react';
import { cn } from '../cn.js';
import { ChevronDownIcon } from '../icons.js';
import { type IInputProps, Input } from '../input/input.js';

/** Without `multiple` and `size`: they show a list instead of a control with one option. */
export interface ISelectProps extends Omit<ComponentProps<'select'>, 'className' | 'multiple' | 'size'> {
  className?: string | undefined;
}

/** A native select with the look of an `Input`. Inside a `Field`, it takes its label, description and error. */
export function Select({ className, ...props }: ISelectProps) {
  return (
    // It is as wide as its parent only while the select is, so `w-auto` works in a row.
    <span className="flex min-w-0 items-center has-[>.w-full]:w-full">
      <Input
        // `Input` gives its props to the element of `render`, so the events and the ref are those of a select.
        {...(props as IInputProps)}
        render={<select />}
        className={cn('peer appearance-none pe-9', className)}
      />
      {/* The margins add up to its width, so it stays over the end of the select at any width. */}
      <span className="pointer-events-none relative -ms-7 me-3 shrink-0 text-muted-foreground peer-disabled:opacity-50">
        <ChevronDownIcon />
      </span>
    </span>
  );
}
