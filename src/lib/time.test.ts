import { describe, expect, it } from 'vitest';
import { calendarDate, formatCalendarDate, formatClockTime } from './time';

// 22:00 on Friday 4 December in London.
const fridayNightInLondon = new Date('2026-12-04T22:00:00Z');

describe('calendarDate', () => {
  it("gives the date in the region's time zone, not the viewer's", () => {
    expect(calendarDate('Europe/London', fridayNightInLondon)).toBe('2026-12-04');
    expect(calendarDate('America/New_York', fridayNightInLondon)).toBe('2026-12-04');
    // It's already Saturday morning in Sydney and Tokyo.
    expect(calendarDate('Australia/Sydney', fridayNightInLondon)).toBe('2026-12-05');
    expect(calendarDate('Asia/Tokyo', fridayNightInLondon)).toBe('2026-12-05');
  });
});

describe('formatCalendarDate', () => {
  it('writes the date out in full', () => {
    expect(formatCalendarDate('2026-12-05')).toBe('Saturday 5 December');
  });
});

describe('formatClockTime', () => {
  it('shows a moment as the clock time in the given zone', () => {
    const airstamp = '2026-12-05T01:00:00+00:00';
    expect(formatClockTime(airstamp, 'America/New_York')).toBe('20:00');
    expect(formatClockTime(airstamp, 'Europe/London')).toBe('01:00');
  });

  it('follows summer time', () => {
    expect(formatClockTime('2026-07-01T19:00:00+00:00', 'Europe/London')).toBe('20:00');
  });
});
