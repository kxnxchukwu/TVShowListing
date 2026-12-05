import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from './test/renderApp';
import { usePreferences } from './stores/preferences';
import {
  httpError,
  makeEpisode,
  makeScheduled,
  makeShow,
  mockTvmaze,
  withEpisodes,
} from './test/tvmaze';

const episodeTitles = () =>
  screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

// 22:00 on Friday 4 December in London: already Saturday in Sydney.
const FRIDAY_NIGHT = new Date('2026-12-04T22:00:00Z');
const UK = {
  GB: '/schedule?country=GB&date=2026-12-04',
  IE: '/schedule?country=IE&date=2026-12-04',
};

describe('home page', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(FRIDAY_NIGHT);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("lists today's UK and Ireland schedule without news", async () => {
    const drama = makeShow({ name: 'Doctor Who' });
    const news = makeShow({ name: 'BBC News', type: 'News' });
    mockTvmaze({
      [UK.GB]: [
        makeScheduled('2026-12-04T18:00:00+00:00', news, { name: 'Six O’Clock News' }),
        makeScheduled('2026-12-04T19:00:00+00:00', drama, { name: 'The Star Beast' }),
      ],
      [UK.IE]: [],
    });

    renderApp('/');

    expect(await screen.findByText('The Star Beast')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Country' })).toHaveValue('uk');
    expect(screen.getByText('Friday 4 December · UK time')).toBeInTheDocument();
    expect(document.title).toBe('Episodic: on TV today in the UK and Ireland');
    expect(screen.getByRole('link', { name: 'Doctor Who' })).toHaveAttribute(
      'href',
      `/shows/${drama.id}`,
    );
    expect(screen.getByText(/19:00 · S1 · E1/)).toBeInTheDocument();
    expect(screen.queryByText('Six O’Clock News')).not.toBeInTheDocument();
  });

  it("shows another country's schedule in its own time, and remembers the choice", async () => {
    const show = makeShow({ name: 'Late Night' });
    const fetchMock = mockTvmaze({
      [UK.GB]: [],
      [UK.IE]: [],
      '/schedule?country=US&date=2026-12-04': [
        // 02:00 Saturday in New York, still part of Friday night's TV.
        makeScheduled('2026-12-05T07:00:00+00:00', show, { name: 'After Hours' }),
        makeScheduled('2026-12-05T01:00:00+00:00', show, { name: 'Prime Time', number: 2 }),
      ],
    });

    const { user } = renderApp('/');
    await screen.findByRole('heading', { name: 'Nothing on today' });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Country' }), 'us');

    expect(await screen.findByText('Prime Time')).toBeInTheDocument();
    expect(screen.getByText('Friday 4 December · Eastern time')).toBeInTheDocument();
    expect(document.title).toBe('Episodic: on TV today in the United States');
    expect(episodeTitles()).toEqual(['Prime Time', 'After Hours']);
    expect(screen.getByText(/^20:00 · /)).toBeInTheDocument();
    expect(screen.getByText(/^02:00 · /)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/schedule?country=US&date=2026-12-04',
      expect.anything(),
    );
    expect(usePreferences.getState().regionId).toBe('us');
  });

  it("asks for tomorrow's date where it is already tomorrow", async () => {
    mockTvmaze({ '/schedule?country=AU&date=2026-12-05': [] });
    renderApp('/?country=au');

    expect(await screen.findByText('Saturday 5 December · Sydney time')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Nothing on today' })).toBeInTheDocument();
    expect(
      screen.getByText(/TVMaze only lists a few shows a day in Australia/),
    ).toBeInTheDocument();
  });

  it('opens on the last country picked when the link names none', async () => {
    usePreferences.setState({ regionId: 'jp' });
    mockTvmaze({ '/schedule?country=JP&date=2026-12-05': [] });
    renderApp('/');
    expect(await screen.findByRole('combobox', { name: 'Country' })).toHaveValue('jp');
  });

  it('shows an error with a retry button that loads the schedule again', async () => {
    let fail = true;
    const show = makeShow({ name: 'Taskmaster' });
    mockTvmaze({
      [UK.GB]: () =>
        fail
          ? httpError(500)
          : [makeScheduled('2026-12-04T21:00:00+00:00', show, { name: 'Heat 1' })],
      [UK.IE]: [],
    });

    const { user } = renderApp('/');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("Couldn't load today's schedule");

    fail = false;
    await user.click(within(alert).getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Heat 1')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('says when nothing is on', async () => {
    mockTvmaze({ [UK.GB]: [], [UK.IE]: [] });
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Nothing on today' })).toBeInTheDocument();
  });
});

describe('search', () => {
  it('finds a show from the header and opens it on its latest season', async () => {
    const show = makeShow({
      name: 'Slow Horses',
      status: 'Running',
      ended: null,
      genres: ['Drama'],
      summary: '<p>Failed spies.</p>',
    });
    mockTvmaze({
      '/search/shows?q=slow horses': [{ score: 1, show }],
      [`/shows/${show.id}?embed=episodes`]: withEpisodes(show, [
        makeEpisode({ season: 1, number: 1, name: 'Failure’s Contagious' }),
        makeEpisode({ season: 2, number: 1, name: 'Last Stop' }),
        makeEpisode({ season: 2, number: 2, name: 'From Upshott with Love' }),
      ]),
    });

    const { user } = renderApp('/');
    await user.type(
      screen.getByRole('searchbox', { name: 'Search for a show' }),
      'slow horses{Enter}',
    );

    expect(
      await screen.findByRole('heading', { name: 'Results for “slow horses”' }),
    ).toBeInTheDocument();
    await user.click(await screen.findByRole('link', { name: /Slow Horses/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Slow Horses' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Failed spies.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Season 2' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(episodeTitles()).toEqual(['Last Stop', 'From Upshott with Love']);

    await user.click(screen.getByRole('button', { name: 'Season 1' }));
    expect(episodeTitles()).toEqual(['Failure’s Contagious']);
  });

  it('says when no show matches', async () => {
    mockTvmaze({ '/search/shows?q=zzz': [] });
    renderApp('/search?q=zzz');
    expect(
      await screen.findByRole('heading', { name: 'No shows match “zzz”' }),
    ).toBeInTheDocument();
  });

  it('shows an error when the search fails', async () => {
    mockTvmaze({ '/search/shows?q=doctor': httpError(503) });
    renderApp('/search?q=doctor');
    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't search for shows");
  });
});

describe('show page', () => {
  it('uses a dropdown for shows with more than 10 seasons', async () => {
    const show = makeShow({ name: 'Gogglebox' });
    const episodes = Array.from({ length: 12 }, (_, index) =>
      makeEpisode({ season: index + 1, name: `Series ${index + 1} opener` }),
    );
    mockTvmaze({ [`/shows/${show.id}?embed=episodes`]: withEpisodes(show, episodes) });

    const { user } = renderApp(`/shows/${show.id}?season=3`);

    const select = await screen.findByRole('combobox', { name: 'Season' });
    expect(select).toHaveValue('3');
    expect(episodeTitles()).toEqual(['Series 3 opener']);

    await user.selectOptions(select, '11');
    expect(episodeTitles()).toEqual(['Series 11 opener']);
  });

  it('names seasons after their year for daily shows', async () => {
    const show = makeShow({ name: 'The Price is Right', status: 'Running', ended: null });
    mockTvmaze({
      [`/shows/${show.id}?embed=episodes`]: withEpisodes(show, [
        makeEpisode({ season: 2025, number: 190, name: 'Last of 2025' }),
        makeEpisode({ season: 2026, number: 182, name: 'Fri, Dec 4, 2026' }),
      ]),
    });

    renderApp(`/shows/${show.id}`);

    expect(await screen.findByRole('button', { name: '2026' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: '2025' })).toBeInTheDocument();
    expect(screen.getByText('2026 · E182 · 30 min')).toBeInTheDocument();
  });

  it('shows "Page not found" for a show TVMaze does not have', async () => {
    mockTvmaze({});
    renderApp('/shows/999');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('favourites', () => {
  it('saves an episode, lists it on the Favourites page and removes it again', async () => {
    const show = makeShow({ name: 'Fleabag' });
    mockTvmaze({
      [`/shows/${show.id}?embed=episodes`]: withEpisodes(show, [
        makeEpisode({ name: 'Episode One' }),
        makeEpisode({ name: 'Episode Two', number: 2 }),
      ]),
    });

    const { user } = renderApp(`/shows/${show.id}`);

    await user.click(await screen.findByRole('button', { name: 'Add Episode Two to favourites' }));
    expect(
      screen.getByRole('button', { name: 'Remove Episode Two from favourites' }),
    ).toHaveAttribute('aria-pressed', 'true');
    const mainNav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(mainNav).getByRole('link', { name: 'Favourites, 1 saved' })).toBeInTheDocument();

    await user.click(within(mainNav).getByRole('link', { name: 'Favourites, 1 saved' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Favourites' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1 episode')).toBeInTheDocument();
    expect(episodeTitles()).toEqual(['Episode Two']);
    expect(screen.getByRole('link', { name: 'Fleabag' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Episode Two from favourites' }));

    expect(screen.getByRole('heading', { name: 'No favourites yet' })).toBeInTheDocument();
    expect(within(mainNav).getByRole('link', { name: 'Favourites, 0 saved' })).toBeInTheDocument();
  });

  it('sends the old /faves address to /favourites', async () => {
    renderApp('/faves');
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'No favourites yet' })).toBeInTheDocument(),
    );
  });
});
