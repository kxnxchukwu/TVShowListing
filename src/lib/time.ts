import { useSyncExternalStore } from 'react';

const dateFormatters = new Map<string, Intl.DateTimeFormat>();
const timeFormatters = new Map<string, Intl.DateTimeFormat>();

function cached(
  cache: Map<string, Intl.DateTimeFormat>,
  timeZone: string,
  make: () => Intl.DateTimeFormat,
) {
  let formatter = cache.get(timeZone);
  if (!formatter) {
    formatter = make();
    cache.set(timeZone, formatter);
  }
  return formatter;
}

/** The date in a time zone as "YYYY-MM-DD". Sydney can be a day ahead of London. */
export function calendarDate(timeZone: string, now: Date = new Date()): string {
  const formatter = cached(
    dateFormatters,
    timeZone,
    () =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }),
  );
  const part = (type: string) =>
    formatter.formatToParts(now).find((piece) => piece.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/** "Friday 4 December" for a "YYYY-MM-DD" date. */
export function formatCalendarDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

/** "20:00": a moment shown as the clock time in one time zone. */
export function formatClockTime(isoTimestamp: string, timeZone: string): string {
  return cached(
    timeFormatters,
    timeZone,
    () =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }),
  ).format(new Date(isoTimestamp));
}

const subscribeToMinutes = (onChange: () => void) => {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
};

/**
 * Today's date in a time zone, as "YYYY-MM-DD". Checked every minute, so a
 * page left open past midnight moves on to the new day.
 */
export const useCalendarDate = (timeZone: string) =>
  useSyncExternalStore(subscribeToMinutes, () => calendarDate(timeZone));
