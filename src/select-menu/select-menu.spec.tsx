import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { Controller, useForm, type UseFormReturn } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Field, Input, SelectMenu } from '../index.js';

interface ITask {
  status: string;
}

const options = [
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
  { value: 'archived', label: 'Archived', disabled: true },
];

function renderForm(status?: string, mode: 'onSubmit' | 'onBlur' = 'onSubmit') {
  const onSubmit = vi.fn();
  let form!: UseFormReturn<ITask>;
  function TaskForm() {
    form = useForm<ITask>({ mode, ...(status !== undefined && { defaultValues: { status } }) });
    return (
      <form onSubmit={form.handleSubmit((task) => onSubmit(task))}>
        <Field label="Status" description="Everyone sees it" error={form.formState.errors.status?.message}>
          <Controller
            name="status"
            control={form.control}
            rules={{ required: 'Choose a status' }}
            render={({ field }) => <SelectMenu {...field} options={options} placeholder="Choose one" />}
          />
        </Field>
        <button type="submit">Send</button>
      </form>
    );
  }
  render(<TaskForm />);
  return { form: () => form, select: screen.getByRole('combobox', { name: 'Status' }), onSubmit, send: () => fireEvent.click(screen.getByText('Send')) };
}

const describedBy = (control: HTMLElement) =>
  (control.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

/** Opens the list with the keyboard. */
async function open(select: HTMLElement) {
  act(() => select.focus());
  fireEvent.keyDown(select, { key: 'ArrowDown' });
  return screen.findByRole('listbox');
}

const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
const isClosed = () => waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());

afterEach(cleanup);

describe('SelectMenu', () => {
  it('should have the label and the description of its field, and show the chosen option', () => {
    const { select } = renderForm('open');

    expect(select.textContent).toBe('Open');
    expect(describedBy(select)).toEqual(['Everyone sees it']);
    expect(select.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('should choose with the keyboard, give the focus back and send the value', async () => {
    const { select, onSubmit, send } = renderForm('open');

    await open(select);
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Open', 'Closed', 'Archived']);
    expect(screen.getByRole('option', { name: 'Open' }).getAttribute('aria-selected')).toBe('true');
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Open'));
    press('ArrowDown');
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Closed'));
    press('Enter');

    await isClosed();
    expect(select.textContent).toBe('Closed');
    await waitFor(() => expect(document.activeElement).toBe(select));
    send();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ status: 'closed' }));
  });

  it('should find an option with a letter, and close with Escape without changes', async () => {
    const { form, select } = renderForm('open');

    await open(select);
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Open'));
    press('c');
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Closed'));
    press('Escape');

    await isClosed();
    expect(form().getValues('status')).toBe('open');
    await waitFor(() => expect(document.activeElement).toBe(select));
  });

  it('should show the values that react-hook-form writes, and the placeholder without one', () => {
    const { form, select } = renderForm('');
    expect(select.textContent).toBe('Choose one');

    act(() => form().setValue('status', 'closed'));
    expect(select.textContent).toBe('Closed');

    act(() => form().reset());
    expect(select.textContent).toBe('Choose one');
  });

  it('should show the error, focus the control and send nothing', async () => {
    const { select, onSubmit, send } = renderForm('');

    send();

    expect((await screen.findByRole('alert')).textContent).toBe('Choose a status');
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(select)).toContain('Choose a status');
    expect(document.activeElement).toBe(select);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should follow a form without default values', async () => {
    const { form, select } = renderForm();

    act(() => form().setValue('status', 'closed'));
    expect(select.textContent).toBe('Closed');

    act(() => form().reset());
    expect(select.textContent).toBe('Choose one');
  });

  it('should not leave the field when the list opens, only when the focus goes to another control', async () => {
    const { form, select } = renderForm('', 'onBlur');

    await open(select);
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('option'));
    expect(form().getFieldState('status').isTouched).toBe(false);
    expect(screen.queryByRole('alert')).toBeNull();

    press('Escape');
    await waitFor(() => expect(document.activeElement).toBe(select));
    act(() => screen.getByText('Send').focus());

    expect((await screen.findByRole('alert')).textContent).toBe('Choose a status');
    expect(form().getFieldState('status').isTouched).toBe(true);
  });

  it('should start with its default value, and send it with a native form', () => {
    render(
      <>
        <form id="task" />
        <SelectMenu aria-label="Status" name="status" form="task" options={options} defaultValue="closed" />
      </>,
    );

    expect(screen.getByRole('combobox').textContent).toBe('Closed');
    expect(new FormData(document.querySelector('form')!).get('status')).toBe('closed');
  });

  it('should choose an option with an empty value, such as all of them', async () => {
    render(<SelectMenu aria-label="Status" options={[{ value: '', label: 'All' }, ...options]} defaultValue="" placeholder="Choose one" />);
    const select = screen.getByRole('combobox');
    expect(select.textContent).toBe('All');

    await open(select);
    expect(screen.getByRole('option', { name: 'All' }).getAttribute('aria-selected')).toBe('true');
  });

  it('should take the type of its value from the state of the application', () => {
    type Status = 'open' | 'closed';
    function Filter() {
      const [status, setStatus] = useState<Status>('open');
      return (
        <SelectMenu
          aria-label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: 'open', label: 'Open' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
      );
    }
    // @ts-expect-error The options have to be of the type of the value.
    const wrong = <SelectMenu value={'open' as Status} options={[{ value: 'opne', label: 'Open' }]} />;
    expect(wrong).toBeTruthy();
    render(<Filter />);

    expect(screen.getByRole('combobox').textContent).toBe('Open');
  });

  it('should have the states of an input', () => {
    render(
      <>
        <Input aria-label="Name" />
        <SelectMenu aria-label="Status" options={options} disabled />
      </>,
    );
    const states = (name: string) =>
      [...screen.getByLabelText(name).classList].filter((item) => /^(focus-visible|disabled|aria-invalid):/.test(item));

    expect(states('Status')).not.toEqual([]);
    expect(states('Status')).toEqual(states('Name'));
    expect(screen.getByLabelText<HTMLButtonElement>('Status').disabled).toBe(true);
  });

  it('should have a list as wide as the control', async () => {
    const { select } = renderForm('open');

    await open(select);

    expect(document.querySelector('.w-\\(--anchor-width\\)')!.contains(screen.getByRole('listbox'))).toBe(true);
  });

  it('should let className win over its own classes', () => {
    render(<SelectMenu aria-label="Status" options={options} className="h-8 w-auto" />);
    const { classList } = screen.getByRole('combobox');

    expect([...classList]).toEqual(expect.arrayContaining(['h-8', 'w-auto']));
    for (const other of ['h-9', 'w-full']) expect(classList.contains(other)).toBe(false);
  });
});
