import type { Page } from '@playwright/test';

const show = (id: number, name: string, extra: Record<string, unknown> = {}) => ({
  id,
  name,
  type: 'Scripted',
  genres: ['Drama'],
  premiered: '2022-04-01',
  ended: null,
  status: 'Running',
  summary: `<p>${name} summary.</p>`,
  image: null,
  rating: { average: 8.2 },
  ...extra,
});

const episode = (id: number, season: number, number: number, name: string) => ({
  id,
  name,
  season,
  number,
  airdate: '2024-01-01',
  runtime: 50,
  summary: null,
  image: null,
});

export const slowHorses = show(1, 'Slow Horses');
export const longRunner = show(3, 'Taskmaster');
export const bulletin = show(2, 'Evening Bulletin', { type: 'News' });

const routes: Record<string, unknown> = {
  '/schedule?country=GB': [
    { ...episode(101, 4, 1, 'Identity Crisis'), airtime: '21:00', show: slowHorses },
    { ...episode(102, 1, 1, 'Tonight’s Headlines'), airtime: '18:00', show: bulletin },
  ],
  '/schedule?country=IE': [],
  '/search/shows?q=slow horses': [{ score: 1, show: slowHorses }],
  '/shows/1?embed=episodes': {
    ...slowHorses,
    _embedded: {
      episodes: [
        episode(11, 1, 1, 'Failure’s Contagious'),
        episode(12, 1, 2, 'Work Drinks'),
        episode(21, 2, 1, 'Last Stop'),
      ],
    },
  },
  '/shows/3?embed=episodes': {
    ...longRunner,
    _embedded: {
      episodes: Array.from({ length: 8 }, (_, index) =>
        episode(300 + index, index + 1, 1, `Series ${index + 1} opener`),
      ),
    },
  },
};

/** Answer TVMaze requests with canned data. Anything else from TVMaze gets a 404. */
export async function mockTvmaze(page: Page, overrides: Record<string, unknown> = {}) {
  const table = { ...routes, ...overrides };
  await page.route('https://api.tvmaze.com/**', (route) => {
    const url = new URL(route.request().url());
    const body = table[url.pathname + decodeURIComponent(url.search)];
    return body === undefined
      ? route.fulfill({ status: 404, body: 'Not found' })
      : route.fulfill({ json: body });
  });
}
