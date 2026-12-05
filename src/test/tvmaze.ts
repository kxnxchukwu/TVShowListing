import { vi } from 'vitest';
import type { Episode, ScheduledEpisode, Show, ShowWithEpisodes } from '../api/tvmaze';

let nextId = 1;

export function makeShow(overrides: Partial<Show> = {}): Show {
  const id = overrides.id ?? nextId++;
  return {
    id,
    name: `Show ${id}`,
    type: 'Scripted',
    genres: [],
    premiered: '2020-01-01',
    ended: '2022-01-01',
    status: 'Ended',
    summary: null,
    image: null,
    rating: { average: null },
    ...overrides,
  };
}

export function makeEpisode(overrides: Partial<Episode> = {}): Episode {
  const id = overrides.id ?? nextId++;
  return {
    id,
    name: `Episode ${id}`,
    season: 1,
    number: 1,
    airdate: '2020-01-01',
    runtime: 30,
    summary: null,
    image: null,
    ...overrides,
  };
}

/** An episode from the schedule, airing at `airstamp`, such as "2026-12-04T20:00:00+00:00". */
export function makeScheduled(
  airstamp: string,
  show: Show,
  overrides: Partial<Episode> = {},
): ScheduledEpisode {
  return { ...makeEpisode(overrides), airtime: airstamp.slice(11, 16), airstamp, show };
}

export function withEpisodes(show: Show, episodes: Episode[]): ShowWithEpisodes {
  return { ...show, _embedded: { episodes } };
}

/** A response a mocked route should fail with, instead of returning JSON. */
export const httpError = (status: number) => ({ httpError: status });

type Reply = unknown | ReturnType<typeof httpError>;

/**
 * Answer TVMaze requests from a table keyed by path and query, such as
 * "/schedule?country=GB". A function value is called on every request, so it
 * can change its answer. Anything not in the table gets a 404.
 */
export function mockTvmaze(routes: Record<string, Reply | (() => Reply)>) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const route = routes[url.pathname + decodeURIComponent(url.search)];
    const reply = typeof route === 'function' ? (route as () => Reply)() : route;
    if (reply === undefined) return new Response('Not found', { status: 404 });
    if (reply && typeof reply === 'object' && 'httpError' in reply) {
      return new Response('Error', { status: reply.httpError as number });
    }
    return Response.json(reply);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
