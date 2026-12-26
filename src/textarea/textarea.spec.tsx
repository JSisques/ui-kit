import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Field, Input, Textarea } from '../index.js';

interface ITask {
  notes: string;
}

function renderForm(notes: string, onSubmit = vi.fn()) {
  let form!: UseFormReturn<ITask>;
  function TaskForm() {
    form = useForm<ITask>({ defaultValues: { notes } });
    return (
      <form onSubmit={form.handleSubmit((task) => onSubmit(task))}>
        <Field label="Notes" description="Everyone sees them" error={form.formState.errors.notes?.message}>
          <Textarea rows={4} {...form.register('notes', { required: 'Write your notes' })} />
        </Field>
        <button type="submit">Send</button>
      </form>
    );
  }
  render(<TaskForm />);
  const textarea = screen.getByLabelText<HTMLTextAreaElement>('Notes');
  return { form: () => form, textarea, onSubmit, send: () => fireEvent.click(screen.getByRole('button')) };
}

const describedBy = (control: HTMLElement) =>
  (control.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

afterEach(cleanup);

describe('Textarea', () => {
  it('should be a native textarea with the label and the description of its field', () => {
    const { textarea } = renderForm('One');

    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea.getAttribute('rows')).toBe('4');
    expect(describedBy(textarea)).toEqual(['Everyone sees them']);
    expect(textarea.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('should send what react-hook-form registers, with its line breaks', async () => {
    const { textarea, onSubmit, send } = renderForm('One');

    expect(textarea.value).toBe('One');
    fireEvent.change(textarea, { target: { value: 'One\nTwo' } });
    send();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ notes: 'One\nTwo' }));
  });

  it('should show the values that react-hook-form writes', () => {
    const { form, textarea } = renderForm('One');

    act(() => form().setValue('notes', 'Two'));
    expect(textarea.value).toBe('Two');

    act(() => form().reset());
    expect(textarea.value).toBe('One');
  });

  it('should show the error, focus the textarea and send nothing, until the value is right', async () => {
    const { textarea, onSubmit, send } = renderForm('');

    send();

    expect((await screen.findByRole('alert')).textContent).toBe('Write your notes');
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(textarea)).toContain('Write your notes');
    expect(document.activeElement).toBe(textarea);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(textarea, { target: { value: 'One' } });

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(textarea.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('should have the states of an input', () => {
    render(
      <>
        <Input aria-label="Name" />
        <Textarea aria-label="Notes" disabled />
      </>,
    );
    const states = (name: string) =>
      [...screen.getByLabelText(name).classList].filter((item) => /^(focus-visible|disabled|aria-invalid):/.test(item));

    expect(states('Notes')).not.toEqual([]);
    expect(states('Notes')).toEqual(states('Name'));
    expect(screen.getByLabelText<HTMLTextAreaElement>('Notes').disabled).toBe(true);
  });

  it('should let its rows set the height, and className win over its own classes', () => {
    render(
      <>
        <Textarea aria-label="Notes" />
        <Textarea aria-label="Summary" className="h-40 w-auto" />
      </>,
    );
    const notes = screen.getByLabelText('Notes').classList;
    const summary = screen.getByLabelText('Summary').classList;

    expect(notes.contains('h-auto')).toBe(true);
    expect(notes.contains('h-9')).toBe(false);
    expect([...summary]).toEqual(expect.arrayContaining(['h-40', 'w-auto']));
    expect(summary.contains('h-auto')).toBe(false);
    expect(summary.contains('w-full')).toBe(false);
  });
});
