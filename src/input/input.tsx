import { Input as BaseInput } from '@base-ui/react/input';
import type { ComponentProps } from 'react';
import { cn } from '../cn.js';

/** The look and the states of an input, for a control that is another element. They are not public. */
export const inputClasses =
  'h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive md:text-sm';

export interface IInputProps extends Omit<ComponentProps<typeof BaseInput>, 'className'> {
  className?: string | undefined;
}

/** A text input. Inside a `Field`, it takes its label, description and error. */
export function Input({ className, ...props }: IInputProps) {
  return (
    <BaseInput
      className={cn(inputClasses, className)}
      {...props}
    />
  );
}
