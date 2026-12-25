import { Field as BaseField } from '@base-ui/react/field';
import type { ReactNode } from 'react';
import { cn } from '../cn.js';

export interface IFieldProps {
  label: ReactNode;
  description?: ReactNode;
  /** The message of the error, such as `errors.email?.message` of react-hook-form. Without it, the field is valid. */
  error?: string | undefined;
  className?: string | undefined;
  /** The control, such as an `Input`. */
  children: ReactNode;
}

/** Joins a control with its label, its description and its error, also for a screen reader. */
export function Field({ label, description, error, className, children }: IFieldProps) {
  return (
    <BaseField.Root invalid={Boolean(error)} className={cn('flex flex-col gap-1.5', className)}>
      <BaseField.Label className="text-sm font-medium">{label}</BaseField.Label>
      {children}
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
