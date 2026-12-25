import { ProblemDetailsError } from '@jsisques/ddd-kit/presentation';
import { setServerErrors } from '@jsisques/react-kit/forms';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Field, Input } from '../index.js';

interface IOrder {
  email: string;
}

function renderForm(onSubmit = vi.fn()) {
  let form!: UseFormReturn<IOrder>;
  function OrderForm() {
    form = useForm<IOrder>({ defaultValues: { email: 'ana@example.com' } });
    return (
      <form onSubmit={form.handleSubmit((order) => onSubmit(order))}>
        <Field label="Email" description="We send the receipt here" error={form.formState.errors.email?.message}>
          <Input {...form.register('email', { required: 'Write your email' })} />
        </Field>
        <button type="submit">Send</button>
      </form>
    );
  }
  render(<OrderForm />);
  const input = screen.getByLabelText<HTMLInputElement>('Email');
  return { form: () => form, input, onSubmit, send: () => fireEvent.click(screen.getByRole('button')) };
}

const describedBy = (input: HTMLElement) =>
  (input.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

afterEach(cleanup);

describe('Field', () => {
  it('should join the input with its label and description', () => {
    const { input } = renderForm();

    expect(describedBy(input)).toEqual(['We send the receipt here']);
    expect(input.getAttribute('aria-invalid')).not.toBe('true');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('should send what react-hook-form registers', async () => {
    const { input, onSubmit, send } = renderForm();

    expect(input.value).toBe('ana@example.com');
    fireEvent.change(input, { target: { value: 'eva@example.com' } });
    send();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: 'eva@example.com' }));
  });

  it('should show the values that react-hook-form writes', () => {
    const { form, input } = renderForm();

    act(() => form().setValue('email', 'eva@example.com'));
    expect(input.value).toBe('eva@example.com');

    act(() => form().reset());
    expect(input.value).toBe('ana@example.com');
  });

  it('should show the error, focus the input and send nothing, until the value is right', async () => {
    const { input, onSubmit, send } = renderForm();

    fireEvent.change(input, { target: { value: '' } });
    send();

    expect((await screen.findByRole('alert')).textContent).toBe('Write your email');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(input)).toContain('Write your email');
    expect(document.activeElement).toBe(input);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'eva@example.com' } });

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(input.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('should show the error of the server', () => {
    const { form, input } = renderForm();
    const error = new ProblemDetailsError({
      type: 'about:blank',
      title: 'Invalid',
      status: 422,
      detail: 'Invalid',
      code: 'ANY',
      issues: [{ pointer: '#/email', detail: 'It is already taken' }],
    });

    act(() => void setServerErrors(form(), error));

    expect(screen.getByRole('alert').textContent).toBe('It is already taken');
    expect(describedBy(input)).toContain('It is already taken');
  });
});
