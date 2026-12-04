const BASE_URL = 'https://api.tvmaze.com';

export interface TvmazeImage {
  medium: string;
  original: string;
}

export interface Show {
  id: number;
  name: string;
  /** TVMaze's show type, such as "Scripted", "Reality", "News" or "Talk Show". */
  type: string;
  genres: string[];
  premiered: string | null;
  ended: string | null;
  status: string;
  summary: string | null;
  image: TvmazeImage | null;
  rating: { average: number | null };
}

export interface Episode {
  id: number;
  name: string;
  season: number;
  number: number | null;
  airdate: string;
  runtime: number | null;
  summary: string | null;
  image: TvmazeImage | null;
}

export interface ShowWithEpisodes extends Show {
  _embedded: { episodes: Episode[] };
}

/** An episode from the schedule endpoint, which embeds its show. */
export interface ScheduledEpisode extends Episode {
  /** Clock time in the network's own time zone, such as "20:00". */
  airtime: string;
  /** The exact moment it airs, such as "2026-12-04T20:00:00+00:00". */
  airstamp: string;
  show: Show;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, { signal });
  if (!response.ok) {
    throw new ApiError(`TVMaze request failed: ${response.status}`, response.status);
  }
  return (await response.json()) as T;
}

/** Shows whose name matches the query, best match first. */
export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const results = await get<{ score: number; show: Show }[]>(
    `/search/shows?q=${encodeURIComponent(query)}`,
    signal,
  );
  return results.map((result) => result.show);
}

/** One show by its TVMaze id, with all of its episodes. */
export function getShowWithEpisodes(id: number, signal?: AbortSignal): Promise<ShowWithEpisodes> {
  return get(`/shows/${id}?embed=episodes`, signal);
}

/** The single best match for a show name, with all of its episodes. */
export function findShowWithEpisodes(
  name: string,
  signal?: AbortSignal,
): Promise<ShowWithEpisodes> {
  return get(`/singlesearch/shows?q=${encodeURIComponent(name)}&embed=episodes`, signal);
}

/**
 * Episodes airing on TV in one country on one day.
 * `country` is an ISO 3166-1 code such as "GB" or "US"; `date` is "YYYY-MM-DD".
 */
export function getSchedule(
  country: string,
  date: string,
  signal?: AbortSignal,
): Promise<ScheduledEpisode[]> {
  return get(
    `/schedule?country=${encodeURIComponent(country)}&date=${encodeURIComponent(date)}`,
    signal,
  );
}
