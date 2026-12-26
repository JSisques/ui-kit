/** A `YYYY-MM-DD` as the local midnight of that day, as the calendar needs. `new Date(text)` would be the midnight of UTC. */
export function toDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, date);
}

export function toDay(date: Date): string {
  const pad = (value: number, length: number) => String(value).padStart(length, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/** Formats dates in a language. The calendar is Gregorian, also where the language has another one. */
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory' });
}

// From the data of CLDR 48. In the other regions the week starts on Monday, but in Maldives on Friday.
const sundayRegions =
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'.split(' ');
const saturdayRegions = 'AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'.split(' ');

type TWeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

interface ILocaleWithWeek extends Omit<Intl.Locale, 'getWeekInfo' | 'weekInfo'> {
  getWeekInfo?: (() => { firstDay: number }) | undefined;
  weekInfo?: { firstDay: number } | undefined;
}

/** The first day of the week of a language, where 0 is Sunday. */
export function firstDayOfWeek(tag: string): TWeekDay {
  const locale: ILocaleWithWeek = new Intl.Locale(tag);
  const week = locale.getWeekInfo?.() ?? locale.weekInfo;
  if (week) return (week.firstDay % 7) as TWeekDay;

  // Not every browser tells it: Firefox does not.
  const region = locale.maximize().region ?? '';
  if (sundayRegions.includes(region)) return 0;
  if (saturdayRegions.includes(region)) return 6;
  return region === 'MV' ? 5 : 1;
}
