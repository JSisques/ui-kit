import { Field as BaseField } from '@base-ui/react/field';
import type { ReactNode } from 'react';
import { cn } from '../cn.js';

export interface IFieldProps {
  label: ReactNode;
  description?: ReactNode;
  /** The message of the error, such as `errors.email?.message` of react-hook-form. Without it, the field is valid. */
  error?: string | undefined;
  /** `horizontal` puts the control before its label, as a `Checkbox` needs. */
  orientation?: 'vertical' | 'horizontal' | undefined;
  className?: string | undefined;
  /** The control, such as an `Input`. */
  children: ReactNode;
}

/** Joins a control with its label, its description and its error, also for a screen reader. */
export function Field({ label, description, error, orientation = 'vertical', className, children }: IFieldProps) {
  const horizontal = orientation === 'horizontal';
  return (
    <BaseField.Root
      invalid={Boolean(error)}
      className={cn(
        // The description and the error go below the label, in the second column.
        horizontal ? 'grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1.5 *:col-start-2 *:first:col-start-1' : 'flex flex-col gap-1.5',
        className,
      )}
    >
      {horizontal && children}
      <BaseField.Label className="text-sm font-medium">{label}</BaseField.Label>
      {!horizontal && children}
      {description && <BaseField.Description className="text-sm text-muted-foreground">{description}</BaseField.Description>}
      {error && (
        // `setServerErrors` of react-kit joins several messages with a line break.
        <BaseField.Error match role="alert" className="text-sm whitespace-pre-line text-destructive">
          {error}
        </BaseField.Error>
      )}
    </BaseField.Root>
  );
}
