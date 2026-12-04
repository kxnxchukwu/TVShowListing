import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Episode, Show } from '../api/tvmaze';

/** A saved episode, with enough of its show to display it without another request. */
export type FavouriteShow = Pick<Show, 'id' | 'name'> & {
  /** The show's poster, used when the episode has no image. Missing on favourites saved before it was added. */
  image?: Show['image'];
};

export interface FavouriteEpisode extends Episode {
  show: FavouriteShow;
}

interface FavouritesState {
  favourites: FavouriteEpisode[];
  toggleFavourite: (episode: Episode, show: FavouriteShow) => void;
}

export const useFavourites = create<FavouritesState>()(
  persist(
    (set) => ({
      favourites: [],
      toggleFavourite: (episode, show) =>
        set(({ favourites }) => ({
          favourites: favourites.some((favourite) => favourite.id === episode.id)
            ? favourites.filter((favourite) => favourite.id !== episode.id)
            : [
                ...favourites,
                {
                  id: episode.id,
                  name: episode.name,
                  season: episode.season,
                  number: episode.number,
                  airdate: episode.airdate,
                  runtime: episode.runtime,
                  summary: episode.summary,
                  image: episode.image,
                  show: { id: show.id, name: show.name, image: show.image ?? null },
                },
              ],
        })),
    }),
    { name: 'episodic-favourites', version: 1 },
  ),
);

export const useIsFavourite = (episodeId: number) =>
  useFavourites((state) => state.favourites.some((favourite) => favourite.id === episodeId));
