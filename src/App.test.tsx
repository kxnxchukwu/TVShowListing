import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from './test/renderApp';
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

describe('home page', () => {
  it("lists today's UK and Ireland schedule without news", async () => {
    const drama = makeShow({ name: 'Doctor Who' });
    const news = makeShow({ name: 'BBC News', type: 'News' });
    mockTvmaze({
      '/schedule?country=GB': [
        makeScheduled('18:00', news, { name: 'Six O’Clock News' }),
        makeScheduled('19:00', drama, { name: 'The Star Beast' }),
      ],
      '/schedule?country=IE': [],
    });

    renderApp('/');

    expect(await screen.findByText('The Star Beast')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Doctor Who' })).toHaveAttribute(
      'href',
      `/shows/${drama.id}`,
    );
    expect(screen.getByText(/19:00 · S1 · E1/)).toBeInTheDocument();
    expect(screen.queryByText('Six O’Clock News')).not.toBeInTheDocument();
  });

  it('shows an error with a retry button that loads the schedule again', async () => {
    let fail = true;
    const show = makeShow({ name: 'Taskmaster' });
    mockTvmaze({
      '/schedule?country=GB': () =>
        fail ? httpError(500) : [makeScheduled('21:00', show, { name: 'Heat 1' })],
      '/schedule?country=IE': [],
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
    mockTvmaze({ '/schedule?country=GB': [], '/schedule?country=IE': [] });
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
      '/schedule?country=GB': [],
      '/schedule?country=IE': [],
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
