import { useQueries } from '@tanstack/react-query';
import { scheduleQuery } from './queries';
import type { ScheduledEpisode } from './tvmaze';

/** UK and Ireland share a time zone, so their air times can go in one list. */
export const SCHEDULE_COUNTRIES = ['GB', 'IE'] as const;

/** Show types left out of "On TV today": daily bulletins and chat shows crowd out series. */
export const HIDDEN_SHOW_TYPES: readonly string[] = ['News', 'Talk Show'];

/**
 * Combine several countries' schedules into one list: each episode once,
 * hidden show types left out, in air-time order.
 */
export function mergeSchedules(schedules: ScheduledEpisode[][]): ScheduledEpisode[] {
  const byId = new Map<number, ScheduledEpisode>();
  for (const episode of schedules.flat()) {
    if (HIDDEN_SHOW_TYPES.includes(episode.show.type)) continue;
    if (!byId.has(episode.id)) byId.set(episode.id, episode);
  }
  return [...byId.values()].sort(
    (a, b) => a.airtime.localeCompare(b.airtime) || a.show.name.localeCompare(b.show.name),
  );
}

/** Today's UK and Ireland schedule as one list. */
export function useTodaySchedule() {
  return useQueries({
    queries: SCHEDULE_COUNTRIES.map((country) => scheduleQuery(country)),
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
