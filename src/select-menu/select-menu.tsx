import { Select as BaseSelect } from '@base-ui/react/select';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../cn.js';
import { itemVariants, popupClasses } from '../dropdown-menu/dropdown-menu.js';
import { CheckIcon, ChevronDownIcon } from '../icons.js';
import { inputClasses } from '../input/input.js';

export interface ISelectMenuOption<TValue extends string> {
  value: TValue;
  label: ReactNode;
  disabled?: boolean | undefined;
}

export interface ISelectMenuProps<TValue extends string>
  extends Omit<ComponentProps<'button'>, 'children' | 'defaultValue' | 'name' | 'onChange' | 'type' | 'value'> {
  options: readonly ISelectMenuOption<NoInfer<TValue>>[];
  /** Without a value, or with an empty one, it shows the placeholder. */
  value?: TValue | '' | null | undefined;
  defaultValue?: TValue | undefined;
  /** Gets the value and not an event, so it takes the `field` of a `Controller` of react-hook-form. */
  onChange?: ((value: TValue) => void) | undefined;
  name?: string | undefined;
  placeholder?: ReactNode;
}

/**
 * Chooses one option of a list with the look of the kit. Inside a `Field`, it takes its label, description and error.
 * `Select` is the native one: it works with `form.register`, and a phone shows its own picker.
 */
export function SelectMenu<TValue extends string>({
  options,
  value,
  defaultValue,
  onChange,
  name,
  disabled,
  placeholder,
  className,
  ...props
}: ISelectMenuProps<TValue>) {
  return (
    <BaseSelect.Root<TValue>
      items={options}
      // `undefined` leaves it without control, and `null` is no option.
      value={value === '' ? null : value}
      defaultValue={defaultValue}
      onValueChange={(next) => next !== null && onChange?.(next)}
      name={name}
      disabled={disabled}
    >
      <BaseSelect.Trigger
        className={cn(inputClasses, 'flex items-center justify-between gap-2 text-left data-placeholder:text-muted-foreground', className)}
        {...props}
      >
        <BaseSelect.Value placeholder={placeholder} className="truncate" />
        <span className="text-muted-foreground">
          <ChevronDownIcon />
        </span>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        {/* Below the control, and not over it, so both edges line up. */}
        <BaseSelect.Positioner alignItemWithTrigger={false} sideOffset={4} className="z-50 outline-none">
          <BaseSelect.Popup className={cn(popupClasses, 'w-(--anchor-width) min-w-0')}>
            <BaseSelect.List>
              {options.map((option) => (
                <BaseSelect.Item key={option.value} value={option.value} disabled={option.disabled} className={itemVariants()}>
                  <BaseSelect.ItemText className="min-w-0 flex-1">{option.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator>
                    <CheckIcon />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
