import type { ComponentProps } from 'react';
import { cn } from '../cn.js';
import { CheckIcon } from '../icons.js';
import { type IInputProps, Input } from '../input/input.js';

export interface ICheckboxProps extends Omit<ComponentProps<'input'>, 'className' | 'type'> {
  className?: string | undefined;
}

/** A native checkbox. Inside a `Field` with `orientation="horizontal"`, it takes its label, description and error. */
export function Checkbox({ className, ...props }: ICheckboxProps) {
  return (
    <span className="inline-grid shrink-0 place-items-center">
      <Input
        {...(props as IInputProps)}
        type="checkbox"
        className={cn(
          'peer col-start-1 row-start-1 size-4 shrink-0 appearance-none rounded-sm p-0 checked:border-primary checked:bg-primary',
          className,
        )}
      />
      <span className="pointer-events-none invisible col-start-1 row-start-1 text-primary-foreground peer-checked:visible peer-disabled:opacity-50 [&_svg]:size-3">
        <CheckIcon />
      </span>
    </span>
  );
}
