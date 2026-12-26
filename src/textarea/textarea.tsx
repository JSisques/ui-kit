import type { ComponentProps } from 'react';
import { cn } from '../cn.js';
import { type IInputProps, Input } from '../input/input.js';

export interface ITextareaProps extends Omit<ComponentProps<'textarea'>, 'className'> {
  className?: string | undefined;
}

/** A text input with several lines. Inside a `Field`, it takes its label, description and error. */
export function Textarea({ className, ...props }: ITextareaProps) {
  return (
    <Input
      // `Input` gives its props to the element of `render`, so the events and the ref are those of a textarea.
      {...(props as IInputProps)}
      render={<textarea />}
      // Without the fixed height of an input, `rows` sets it.
      className={cn('h-auto py-2', className)}
    />
  );
}
