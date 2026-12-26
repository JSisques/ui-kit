import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Checkbox, Field, Input } from '../index.js';

interface IOrder {
  terms: boolean;
}

function renderForm(terms: boolean, onSubmit = vi.fn()) {
  let form!: UseFormReturn<IOrder>;
  function OrderForm() {
    form = useForm<IOrder>({ defaultValues: { terms } });
    return (
      <form onSubmit={form.handleSubmit((order) => onSubmit(order))}>
        <Field label="I accept the terms" description="They changed in May" error={form.formState.errors.terms?.message} orientation="horizontal">
          <Checkbox {...form.register('terms', { required: 'Accept the terms' })} />
        </Field>
        <button type="submit">Send</button>
      </form>
    );
  }
  render(<OrderForm />);
  const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'I accept the terms' });
  return { form: () => form, checkbox, onSubmit, send: () => fireEvent.click(screen.getByRole('button')) };
}

const describedBy = (control: HTMLElement) =>
  (control.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

afterEach(cleanup);

describe('Checkbox', () => {
  it('should be a native checkbox with the label and the description of its field', () => {
    const { checkbox } = renderForm(false);

    expect([checkbox.tagName, checkbox.type, checkbox.checked]).toEqual(['INPUT', 'checkbox', false]);
    expect(describedBy(checkbox)).toEqual(['They changed in May']);
    expect(checkbox.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('should change with a click on the label, and send a boolean', async () => {
    const { checkbox, onSubmit, send } = renderForm(false);

    fireEvent.click(screen.getByText('I accept the terms'));
    expect(checkbox.checked).toBe(true);
    send();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ terms: true }));
  });

  it('should show the values that react-hook-form writes', () => {
    const { form, checkbox } = renderForm(true);
    expect(checkbox.checked).toBe(true);

    act(() => form().setValue('terms', false));
    expect(checkbox.checked).toBe(false);

    act(() => form().reset());
    expect(checkbox.checked).toBe(true);
  });

  it('should show the error, focus the checkbox and send nothing, until it is checked', async () => {
    const { checkbox, onSubmit, send } = renderForm(false);

    send();

    expect((await screen.findByRole('alert')).textContent).toBe('Accept the terms');
    expect(checkbox.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(checkbox)).toContain('Accept the terms');
    expect(document.activeElement).toBe(checkbox);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(checkbox);

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });

  it('should work without a field, controlled by its checked', () => {
    const onChange = vi.fn();
    render(<Checkbox aria-label="All" checked onChange={(event) => onChange(event.target.checked)} />);
    const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'All' });

    fireEvent.click(checkbox);

    expect(onChange).toHaveBeenCalledWith(false);
    expect(checkbox.checked).toBe(true);
  });

  it('should let className win over its own classes', () => {
    render(<Checkbox aria-label="All" className="size-5" />);
    const { classList } = screen.getByRole('checkbox');

    expect(classList.contains('size-5')).toBe(true);
    for (const other of ['size-4', 'h-9', 'w-full']) expect(classList.contains(other)).toBe(false);
  });
});

describe('Field with an orientation', () => {
  const partsOf = (orientation?: 'horizontal') => {
    const { container } = render(
      <Field label="Label" description="Description" {...(orientation && { orientation })}>
        <Input />
      </Field>,
    );
    const field = container.firstElementChild!;
    return { classes: field.className, parts: [...field.children].map((child) => child.textContent || child.tagName) };
  };

  it('should stay as it was without it', () => {
    expect(partsOf()).toEqual({ classes: 'flex flex-col gap-1.5', parts: ['Label', 'INPUT', 'Description'] });
  });

  it('should put the control before the label when it is horizontal', () => {
    expect(partsOf('horizontal').parts).toEqual(['INPUT', 'Label', 'Description']);
  });
});
