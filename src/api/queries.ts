import { queryOptions } from '@tanstack/react-query';
import { findShowWithEpisodes, getSchedule, getShowWithEpisodes, searchShows } from './tvmaze';

const HOUR = 60 * 60 * 1000;

export const showSearchQuery = (query: string) =>
  queryOptions({
    queryKey: ['shows', 'search', query],
    queryFn: ({ signal }) => searchShows(query, signal),
    enabled: query.trim().length > 0,
  });

export const showQuery = (id: number) =>
  queryOptions({
    queryKey: ['shows', id],
    queryFn: ({ signal }) => getShowWithEpisodes(id, signal),
    staleTime: HOUR,
  });

export const showByNameQuery = (name: string) =>
  queryOptions({
    queryKey: ['shows', 'by-name', name],
    queryFn: ({ signal }) => findShowWithEpisodes(name, signal),
    staleTime: HOUR,
  });

export const scheduleQuery = (country: string, date: string) =>
  queryOptions({
    queryKey: ['schedule', country, date],
    queryFn: ({ signal }) => getSchedule(country, date, signal),
    staleTime: HOUR,
  });
