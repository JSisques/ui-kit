import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DateRangePicker, Field, type IDateRange, type IDateRangePickerProps } from '../index.js';

const labels = { calendar: 'Calendar', previous: 'Before', next: 'After', month: 'Month', year: 'Year', start: 'start', end: 'end' };

function setWidth(width: number) {
  const { happyDOM } = window as unknown as { happyDOM: { setViewport: (viewport: { width: number }) => void } };
  happyDOM.setViewport({ width });
}

function setup({ value = { start: '2026-03-10', end: '2026-03-12' }, ...props }: Partial<IDateRangePickerProps> = {}) {
  const onChange = vi.fn();
  function Controlled() {
    const [range, setRange] = useState(value);
    return (
      <DateRangePicker
        aria-label="Dates"
        locale="en-US"
        placeholder="Choose"
        labels={labels}
        {...props}
        value={range}
        onChange={(next) => {
          onChange(next);
          setRange(next);
        }}
      />
    );
  }
  render(<Controlled />);
  return onChange;
}

const control = () => screen.getByRole('combobox', { name: 'Dates' });
const day = (name: string | RegExp) => screen.getByRole('button', { name });
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

async function open() {
  act(() => control().focus());
  fireEvent.click(control());
  const calendar = await screen.findByRole('dialog', { name: 'Calendar' });
  await waitFor(() => expect(document.activeElement?.closest('[data-day]')).not.toBeNull());
  return calendar;
}

/** Presses a key on the day with the focus, and gives the day that has it afterwards. */
function press(key: string) {
  fireEvent.keyDown(document.activeElement as Element, { key });
  return document.activeElement?.closest('[data-day]')?.getAttribute('data-day');
}

afterEach(() => {
  cleanup();
  setWidth(1024);
});

describe('DateRangePicker', () => {
  it('should show the range in the language of the application, or the placeholder', () => {
    setup({ locale: 'es', value: { start: '2026-01-30', end: '2026-02-02' } });
    expect(control().textContent).toMatch(/30.*ene.*2.*feb.*2026/);
    cleanup();

    setup({ value: null });
    expect(control().textContent).toBe('Choose');
  });

  it('should give a start and an end, and close', async () => {
    const onChange = setup();
    await open();

    fireEvent.click(day(/March 17, 2026/));
    expect(onChange).not.toHaveBeenCalled();
    expect(day('Tuesday, March 17, 2026, start')).toBeDefined();
    fireEvent.click(day(/April 2, 2026/));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-03-17', end: '2026-04-02' });
    await closed();
    await waitFor(() => expect(document.activeElement).toBe(control()));
  });

  it('should give the same range when the end is chosen before the start', async () => {
    const onChange = setup();
    await open();

    fireEvent.click(day(/April 2, 2026/));
    fireEvent.click(day(/March 17, 2026/));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-03-17', end: '2026-04-02' });
  });

  it('should take one day as a range', async () => {
    const onChange = setup();
    await open();

    fireEvent.click(day(/March 17, 2026/));
    fireEvent.click(day(/March 17, 2026/));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-03-17', end: '2026-03-17' });
  });

  it('should say the full date of each day, and which ones are the start and the end', async () => {
    setup();
    await open();

    expect(day('Tuesday, March 10, 2026, start').closest('td')?.getAttribute('aria-selected')).toBe('true');
    expect(day('Wednesday, March 11, 2026').closest('td')?.getAttribute('aria-selected')).toBe('true');
    expect(day('Thursday, March 12, 2026, end')).toBeDefined();
    expect(day('Friday, March 13, 2026').closest('td')?.getAttribute('aria-selected')).toBeNull();
  });

  it('should not show the range in the empty cells of a month', async () => {
    setup({ value: { start: '2026-03-10', end: '2026-04-05' } });
    await open();

    const empty = document.querySelector('[data-day="2026-04-01"][data-outside]');
    expect(empty?.classList).toContain('invisible');
  });

  it('should not let a day out of the limits be chosen', async () => {
    const onChange = setup({ min: '2026-03-05', max: '2026-04-20' });
    await open();

    for (const name of [/March 4, 2026/, /April 21, 2026/]) {
      expect((day(name) as HTMLButtonElement).disabled).toBe(true);
      fireEvent.click(day(name));
      fireEvent.click(day(name));
    }
    for (const name of [/March 5, 2026/, /April 20, 2026/]) expect((day(name) as HTMLButtonElement).disabled).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(day('Before').getAttribute('aria-disabled')).toBe('true');
    expect(day('After').getAttribute('aria-disabled')).toBe('true');
  });

  it('should choose a shortcut of the application', async () => {
    const range = { start: '2025-01-01', end: '2025-12-31' };
    const onChange = setup({ shortcuts: [{ label: 'Last year', range }] });
    await open();

    fireEvent.click(day('Last year'));

    expect(onChange).toHaveBeenCalledExactlyOnceWith(range);
    await closed();
  });

  it('should change the month and the year without going month by month', async () => {
    setup();
    await open();

    fireEvent.change(screen.getAllByRole('combobox', { name: 'Year' })[0] as Element, { target: { value: '2020' } });
    fireEvent.change(screen.getAllByRole('combobox', { name: 'Month' })[0] as Element, { target: { value: '7' } });

    expect(screen.getByRole('grid', { name: 'August 2020' })).toBeDefined();
  });

  it('should offer the years to come without a last day', async () => {
    setup();
    await open();

    const year = screen.getAllByRole('combobox', { name: 'Year' })[0] as HTMLElement;
    expect(within(year).getByRole('option', { name: String(new Date().getFullYear() + 10) })).toBeDefined();
  });

  it.each([
    ['es', 'marzo de 2026', 'lunes', /martes, 10 de marzo de 2026/],
    ['en-US', 'March 2026', 'Sunday', /Tuesday, March 10, 2026/],
  ])('should follow the language %s', async (locale, month, firstDay, name) => {
    setup({ locale });
    await open();

    const grid = screen.getByRole('grid', { name: month });
    expect(grid.querySelector('th')?.getAttribute('aria-label')).toBe(firstDay);
    expect(day(name)).toBeDefined();
  });

  it.each([
    ['en', 'Sunday'],
    ['en-GB', 'Monday'],
    ['ar-EG', 'السبت'],
    ['en-AE', 'Monday'],
    ['en-IS', 'Sunday'],
    ['en-MV', 'Friday'],
  ])('should know the first day of the week of %s in a browser that does not tell it', async (locale, firstDay) => {
    class LocaleWithoutWeek extends Intl.Locale {
      getWeekInfo = undefined;
      weekInfo = undefined;
    }
    vi.stubGlobal('Intl', Object.create(Intl, { Locale: { value: LocaleWithoutWeek } }));
    setup({ locale });
    await open();
    vi.unstubAllGlobals();

    expect(document.querySelector('th')?.getAttribute('aria-label')).toBe(firstDay);
  });

  it('should move with the keyboard, and choose with it', async () => {
    const onChange = setup();
    await open();

    // It starts on the start of the range.
    expect(press('ArrowRight')).toBe('2026-03-11');
    expect(press('ArrowDown')).toBe('2026-03-18');
    expect(press('ArrowLeft')).toBe('2026-03-17');
    expect(press('ArrowUp')).toBe('2026-03-10');
    expect(press('Home')).toBe('2026-03-08');
    expect(press('End')).toBe('2026-03-14');
    expect(press('PageUp')).toBe('2026-02-14');
    expect(press('PageDown')).toBe('2026-03-14');

    // Enter on a button is a click.
    fireEvent.click(document.activeElement as Element);
    expect(press('ArrowRight')).toBe('2026-03-15');
    fireEvent.click(document.activeElement as Element);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-03-14', end: '2026-03-15' });
  });

  it('should close with Escape without a change, and forget the start that was chosen', async () => {
    const onChange = setup();
    await open();
    fireEvent.click(day(/March 17, 2026/));

    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });

    await closed();
    await waitFor(() => expect(document.activeElement).toBe(control()));
    expect(onChange).not.toHaveBeenCalled();
    await open();
    expect(day('Tuesday, March 10, 2026, start')).toBeDefined();
  });

  it.each([
    [1024, 2],
    [375, 1],
  ])('should show, on a screen of %d pixels, %d months', async (width, months) => {
    setWidth(width);
    setup();
    await open();

    expect(screen.getAllByRole('grid')).toHaveLength(months);
  });

  it('should take its label and error from a Field, and the field of a Controller', async () => {
    const seen: (IDateRange | null)[] = [];
    function Form() {
      const form = useForm<{ range: IDateRange | null }>({ defaultValues: { range: null } });
      return (
        <form onSubmit={form.handleSubmit(({ range }) => void seen.push(range))}>
          <Field label="Dates" error={form.formState.errors.range?.message}>
            <Controller
              name="range"
              control={form.control}
              rules={{ required: 'Choose the dates' }}
              render={({ field }) => (
                <DateRangePicker {...field} locale="en-US" labels={labels} shortcuts={[{ label: 'One day', range: { start: '2026-01-01', end: '2026-01-01' } }]} />
              )}
            />
          </Field>
          <button type="submit">Send</button>
        </form>
      );
    }
    render(<Form />);

    fireEvent.click(day('Send'));
    await waitFor(() => expect(control().getAttribute('aria-invalid')).toBe('true'));
    expect(document.activeElement).toBe(control());
    await open();
    fireEvent.click(day('One day'));
    await closed();
    fireEvent.click(day('Send'));

    await waitFor(() => expect(seen).toEqual([{ start: '2026-01-01', end: '2026-01-01' }]));
  });

  it('should not leave the control when the calendar opens', async () => {
    const onBlur = vi.fn();
    setup({ onBlur });
    await open();

    expect(onBlur).not.toHaveBeenCalled();
  });

  it('should not open when it is disabled', () => {
    setup({ disabled: true });

    fireEvent.click(control());

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('should let className win over its own classes', () => {
    setup({ className: 'w-64' });

    expect(control().classList).toContain('w-64');
    expect(control().classList).not.toContain('w-full');
  });
});
