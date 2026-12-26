import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Field, Select } from '../index.js';

interface ITask {
  status: string;
}

function renderForm(status: string, onSubmit = vi.fn()) {
  let form!: UseFormReturn<ITask>;
  function TaskForm() {
    form = useForm<ITask>({ defaultValues: { status } });
    return (
      <form onSubmit={form.handleSubmit((task) => onSubmit(task))}>
        <Field label="Status" description="Everyone sees it" error={form.formState.errors.status?.message}>
          <Select {...form.register('status', { required: 'Choose a status' })}>
            <option value="">None</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </Select>
        </Field>
        <button type="submit">Send</button>
      </form>
    );
  }
  render(<TaskForm />);
  const select = screen.getByLabelText<HTMLSelectElement>('Status');
  return { form: () => form, select, onSubmit, send: () => fireEvent.click(screen.getByRole('button')) };
}

const describedBy = (control: HTMLElement) =>
  (control.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

afterEach(cleanup);

describe('Select', () => {
  it('should be a native select with the label and the description of its field', () => {
    const { select } = renderForm('open');

    expect(select.tagName).toBe('SELECT');
    expect([...select.options].map((option) => option.text)).toEqual(['None', 'Open', 'Closed']);
    expect(describedBy(select)).toEqual(['Everyone sees it']);
    expect(select.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('should send what react-hook-form registers', async () => {
    const { select, onSubmit, send } = renderForm('open');

    fireEvent.change(select, { target: { value: 'closed' } });
    send();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ status: 'closed' }));
  });

  it('should show the values that react-hook-form writes', () => {
    const { form, select } = renderForm('open');

    act(() => form().setValue('status', 'closed'));
    expect(select.value).toBe('closed');

    act(() => form().reset());
    expect(select.value).toBe('open');
  });

  it('should show the error, focus the select and send nothing, until the value is right', async () => {
    const { select, onSubmit, send } = renderForm('');

    send();

    expect((await screen.findByRole('alert')).textContent).toBe('Choose a status');
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(select)).toContain('Choose a status');
    expect(document.activeElement).toBe(select);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(select, { target: { value: 'open' } });

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(select.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('should work without a field, controlled by its value', () => {
    const onChange = vi.fn();
    render(
      <Select aria-label="Language" value="es" onChange={(event) => onChange(event.target.value)}>
        <option value="en">English</option>
        <option value="es">Español</option>
      </Select>,
    );
    const select = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Language' });

    expect(select.value).toBe('es');
    fireEvent.change(select, { target: { value: 'en' } });

    expect(onChange).toHaveBeenCalledWith('en');
    expect(select.value).toBe('es');
  });

  it('should let className win over its own classes', () => {
    render(<Select aria-label="Language" className="h-8 w-auto" />);
    const { classList } = screen.getByRole('combobox');

    expect([...classList]).toEqual(expect.arrayContaining(['h-8', 'w-auto', 'appearance-none']));
    expect(classList.contains('h-9')).toBe(false);
    expect(classList.contains('w-full')).toBe(false);
  });
});
