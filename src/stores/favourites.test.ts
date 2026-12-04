import { describe, expect, it } from 'vitest';
import { useFavourites } from './favourites';
import { makeEpisode, makeShow } from '../test/tvmaze';

describe('favourites store', () => {
  const show = makeShow({ name: 'Girls', image: { medium: 'm.jpg', original: 'o.jpg' } });
  const episode = makeEpisode({ name: 'Pilot' });

  it('adds an episode with its show, then removes it on a second toggle', () => {
    const { toggleFavourite } = useFavourites.getState();

    toggleFavourite(episode, show);
    expect(useFavourites.getState().favourites).toEqual([
      { ...episode, show: { id: show.id, name: 'Girls', image: show.image } },
    ]);

    toggleFavourite(episode, show);
    expect(useFavourites.getState().favourites).toEqual([]);
  });

  it('does not save extra fields from the API, such as an air time', () => {
    useFavourites.getState().toggleFavourite({ ...episode, airtime: '20:00' } as never, show);
    expect(useFavourites.getState().favourites[0]).not.toHaveProperty('airtime');
  });

  it('saves favourites to localStorage so they survive a reload', () => {
    useFavourites.getState().toggleFavourite(episode, show);
    const saved = JSON.parse(localStorage.getItem('episodic-favourites') ?? '{}');
    expect(saved.state.favourites).toHaveLength(1);
  });
});
