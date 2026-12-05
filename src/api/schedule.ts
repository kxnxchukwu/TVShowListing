import { useQueries } from '@tanstack/react-query';
import { scheduleQuery } from './queries';
import type { ScheduledEpisode } from './tvmaze';

export interface ScheduleRegion {
  /** Used in the URL, as in "/?country=us". */
  id: string;
  name: string;
  /** The name as it reads mid-sentence, where it differs: "the United States". */
  nameInSentence?: string;
  /** TVMaze country codes whose schedules are merged into one list. */
  countries: readonly string[];
  /** The zone that decides what "today" is and how air times are shown. */
  timeZone: string;
  /** How times are labelled, such as "Eastern time". */
  timeZoneName: string;
  /** TVMaze lists only a handful of shows a day here. */
  limitedListings?: boolean;
}

export const SCHEDULE_REGIONS: readonly ScheduleRegion[] = [
  {
    id: 'uk',
    name: 'UK and Ireland',
    nameInSentence: 'the UK and Ireland',
    // Both countries share a time zone, so their air times fit in one list.
    countries: ['GB', 'IE'],
    timeZone: 'Europe/London',
    timeZoneName: 'UK time',
  },
  {
    id: 'us',
    name: 'United States',
    nameInSentence: 'the United States',
    countries: ['US'],
    timeZone: 'America/New_York',
    timeZoneName: 'Eastern time',
  },
  {
    id: 'ca',
    name: 'Canada',
    countries: ['CA'],
    timeZone: 'America/Toronto',
    timeZoneName: 'Eastern time',
    limitedListings: true,
  },
  {
    id: 'au',
    name: 'Australia',
    countries: ['AU'],
    timeZone: 'Australia/Sydney',
    timeZoneName: 'Sydney time',
    limitedListings: true,
  },
  {
    id: 'jp',
    name: 'Japan',
    countries: ['JP'],
    timeZone: 'Asia/Tokyo',
    timeZoneName: 'Japan time',
  },
];

export const DEFAULT_REGION = SCHEDULE_REGIONS[0] as ScheduleRegion;

/** "the United States" or "Japan", for use in a sentence. */
export const regionInSentence = (region: ScheduleRegion) => region.nameInSentence ?? region.name;

export const findRegion = (id: string | null | undefined) =>
  SCHEDULE_REGIONS.find((region) => region.id === id);

/** Show types left out of "On TV today": daily bulletins and chat shows crowd out series. */
export const HIDDEN_SHOW_TYPES: readonly string[] = ['News', 'Talk Show'];

/**
 * Combine several countries' schedules into one list: each episode once,
 * hidden show types left out, in the order they air.
 *
 * Sorted by the full air timestamp, not the clock time: a late-night show at
 * 02:00 belongs at the end of the evening, not the start of the list.
 */
export function mergeSchedules(schedules: ScheduledEpisode[][]): ScheduledEpisode[] {
  const byId = new Map<number, ScheduledEpisode>();
  for (const episode of schedules.flat()) {
    if (HIDDEN_SHOW_TYPES.includes(episode.show.type)) continue;
    if (!byId.has(episode.id)) byId.set(episode.id, episode);
  }
  return [...byId.values()].sort(
    (a, b) =>
      Date.parse(a.airstamp) - Date.parse(b.airstamp) || a.show.name.localeCompare(b.show.name),
  );
}

/** One region's schedule for one day ("YYYY-MM-DD"), as a single list. */
export function useSchedule(region: ScheduleRegion, date: string) {
  return useQueries({
    queries: region.countries.map((country) => scheduleQuery(country, date)),
    combine: (results) => ({
      data: results.every((result) => result.isSuccess)
        ? mergeSchedules(results.map((result) => result.data ?? []))
        : undefined,
      isPending: results.some((result) => result.isPending),
      isError: results.some((result) => result.isError),
      refetch: () => results.forEach((result) => result.refetch()),
    }),
  });
}
