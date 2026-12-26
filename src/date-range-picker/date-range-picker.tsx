import { Field as BaseField } from '@base-ui/react/field';
import { Popover as BasePopover } from '@base-ui/react/popover';
import { type ComponentProps, type FocusEvent, type ReactNode, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { DayPicker } from 'react-day-picker';
import { Button, buttonVariants } from '../button/button.js';
import { cn } from '../cn.js';
import { popupClasses } from '../dropdown-menu/dropdown-menu.js';
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons.js';
import { inputClasses } from '../input/input.js';
import { dateFormat, firstDayOfWeek, toDate, toDay } from './calendar-dates.js';

/** The first and the last day, both included, as `YYYY-MM-DD`: a day has no time and no time zone. */
export interface IDateRange {
  start: string;
  end: string;
}

export interface IDateRangePickerLabels {
  /** The name of the window with the calendar for a screen reader. */
  calendar: string;
  /** The name of the button that goes to the previous month. */
  previous: string;
  /** The name of the button that goes to the next month. */
  next: string;
  /** The name of the control that chooses the month. */
  month: string;
  /** The name of the control that chooses the year. */
  year: string;
  /** What a screen reader says after the date of the first day. */
  start: string;
  /** What a screen reader says after the date of the last day. */
  end: string;
}

export interface IDateRangePickerShortcut {
  label: ReactNode;
  range: IDateRange;
}

export interface IDateRangePickerProps extends Omit<ComponentProps<'button'>, 'children' | 'defaultValue' | 'onChange' | 'type' | 'value'> {
  value: IDateRange | null | undefined;
  /** Gets the range and not an event, once it has its two days. */
  onChange: (range: IDateRange) => void;
  /** The language of the dates, such as `es` or `en-GB`. It also sets the first day of the week. */
  locale: string;
  labels: IDateRangePickerLabels;
  placeholder?: ReactNode;
  /** The first day that can be chosen, as `YYYY-MM-DD`. */
  min?: string | undefined;
  /** The last day that can be chosen, as `YYYY-MM-DD`. Without it, the years go up to ten from now. */
  max?: string | undefined;
  /** Ranges to choose with one press, such as the last year. */
  shortcuts?: readonly IDateRangePickerShortcut[] | undefined;
}

const twoMonths = '(min-width: 48rem)';

function watchWidth(onChange: () => void) {
  const query = window.matchMedia(twoMonths);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Whether there is room for two months. A second one hidden with CSS could still get the focus. */
function useTwoMonths() {
  return useSyncExternalStore(
    watchWidth,
    () => window.matchMedia(twoMonths).matches,
    () => false,
  );
}

const chevrons = { up: ChevronDownIcon, down: ChevronDownIcon, left: ChevronLeftIcon, right: ChevronRightIcon };
const components = {
  Chevron: ({ orientation = 'left' }: { orientation?: keyof typeof chevrons | undefined }) => {
    const Icon = chevrons[orientation];
    return <Icon />;
  },
};

const navButton = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'pointer-events-auto');
const edge = '*:bg-primary *:text-primary-foreground *:hover:bg-primary *:hover:text-primary-foreground';
const classNames = {
  root: 'relative',
  months: 'flex gap-6',
  // Over the captions, which are in between its two buttons.
  nav: 'pointer-events-none absolute inset-x-0 top-0 flex justify-between',
  button_previous: navButton,
  button_next: navButton,
  chevron: '',
  month: 'flex flex-col gap-2',
  month_caption: 'flex h-9 items-center justify-center',
  dropdowns: 'flex items-center gap-1',
  // The native control is over its text, and transparent.
  dropdown_root: 'relative rounded-md hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring',
  dropdown: 'absolute inset-0 w-full cursor-pointer bg-popover text-popover-foreground opacity-0',
  caption_label: 'flex items-center gap-1 px-1.5 py-1 text-sm font-medium',
  month_grid: 'border-collapse',
  weekday: 'size-9 p-0 text-xs font-normal text-muted-foreground',
  week: '',
  day: 'size-9 p-0 text-center text-sm',
  day_button:
    'size-9 rounded-md outline-none hover:bg-accent hover:text-accent-foreground focus-visible:relative focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
  today: '*:font-bold *:underline',
  range_middle: 'bg-accent text-accent-foreground',
  // The empty cells around a month can be in the range too.
  hidden: 'invisible',
};

/** Chooses a range of dates in a calendar. Inside a `Field`, it takes its label, description and error. */
export function DateRangePicker(allProps: IDateRangePickerProps) {
  const { value, onChange, onBlur, locale, labels, placeholder, min, max, shortcuts, className, ...props } = allProps;
  const [open, setOpen] = useState(false);
  // The first day chosen, while the second one is missing.
  const [draft, setDraft] = useState<string>();
  const popup = useRef<HTMLDivElement>(null);
  const numberOfMonths = useTwoMonths() ? 2 : 1;

  const format = useMemo(
    () => ({
      range: dateFormat(locale, { dateStyle: 'medium' }),
      day: dateFormat(locale, { dateStyle: 'full' }),
      caption: dateFormat(locale, { month: 'long', year: 'numeric' }),
      month: dateFormat(locale, { month: 'long' }),
      weekday: dateFormat(locale, { weekday: 'short' }),
      fullWeekday: dateFormat(locale, { weekday: 'long' }),
      weekStartsOn: firstDayOfWeek(locale),
    }),
    [locale],
  );

  const changeOpen = (next: boolean) => {
    setOpen(next);
    setDraft(undefined);
  };
  const choose = (range: IDateRange) => {
    onChange(range);
    changeOpen(false);
  };
  const chooseDay = (date: Date) => {
    const day = toDay(date);
    if (!draft) return setDraft(day);
    // As text, these dates sort as dates.
    choose(day < draft ? { start: day, end: draft } : { start: draft, end: day });
  };
  const leave = (event: FocusEvent<HTMLButtonElement>) => {
    // The focus goes to the calendar when it opens, and that is not leaving the control.
    if (!popup.current?.contains(event.relatedTarget)) onBlur?.(event);
  };

  const start = draft ?? value?.start;
  const end = draft ? undefined : value?.end;

  return (
    <BasePopover.Root open={open} onOpenChange={changeOpen}>
      <BasePopover.Trigger
        // The label names a button and hides its text. A `combobox` has the label as its name and the text as its value.
        role="combobox"
        className={cn(inputClasses, 'flex items-center justify-between gap-2 text-left', className)}
        {...props}
        onBlur={leave}
        render={<BaseField.Control render={<button type="button" />} />}
      >
        <span className={cn('truncate', !value && 'text-muted-foreground')}>
          {value ? format.range.formatRange(toDate(value.start), toDate(value.end)) : placeholder}
        </span>
        <span className="text-muted-foreground">
          <CalendarIcon />
        </span>
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner align="start" sideOffset={4} collisionPadding={8} className="z-50 outline-none">
          <BasePopover.Popup
            ref={popup}
            aria-label={labels.calendar}
            initialFocus={() => popup.current?.querySelector<HTMLElement>('[data-day] [tabindex="0"]')}
            className={cn(popupClasses, 'flex max-w-(--available-width) flex-col gap-3 overflow-x-auto p-3 md:flex-row')}
          >
            {shortcuts && shortcuts.length > 0 && (
              <div className="flex flex-wrap gap-1 md:flex-col md:border-r md:pr-3">
                {shortcuts.map(({ label, range }, index) => (
                  <Button key={index} variant="ghost" size="sm" className="justify-start" onClick={() => choose(range)}>
                    {label}
                  </Button>
                ))}
              </div>
            )}
            <DayPicker
              mode="range"
              selected={start ? { from: toDate(start), to: end ? toDate(end) : undefined } : undefined}
              onSelect={(_, day) => chooseDay(day)}
              defaultMonth={start ? toDate(start) : new Date()}
              startMonth={min ? toDate(min) : undefined}
              endMonth={max ? toDate(max) : new Date(new Date().getFullYear() + 10, 11)}
              disabled={[...(min ? [{ before: toDate(min) }] : []), ...(max ? [{ after: toDate(max) }] : [])]}
              numberOfMonths={numberOfMonths}
              captionLayout="dropdown"
              locale={{ code: locale }}
              weekStartsOn={format.weekStartsOn}
              formatters={{
                formatCaption: (month) => format.caption.format(month),
                formatMonthDropdown: (month) => format.month.format(month),
                formatWeekdayName: (weekday) => format.weekday.format(weekday),
              }}
              labels={{
                labelNav: () => '',
                labelPrevious: () => labels.previous,
                labelNext: () => labels.next,
                labelMonthDropdown: () => labels.month,
                labelYearDropdown: () => labels.year,
                labelGrid: (month) => format.caption.format(month),
                labelWeekday: (weekday) => format.fullWeekday.format(weekday),
                labelDayButton: (date) => {
                  const day = toDay(date);
                  return [format.day.format(date), day === start && labels.start, day === end && labels.end].filter(Boolean).join(', ');
                },
              }}
              components={components}
              classNames={classNames}
              modifiers={{ edge: [start, end].filter((day) => day !== undefined).map(toDate) }}
              modifiersClassNames={{ edge }}
            />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
