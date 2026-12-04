import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Episode, Show } from '../api/tvmaze';

/** A saved episode, with enough of its show to display it without another request. */
export interface FavouriteEpisode extends Episode {
  show: Pick<Show, 'id' | 'name'>;
}

interface FavouritesState {
  favourites: FavouriteEpisode[];
  toggleFavourite: (episode: Episode, show: Pick<Show, 'id' | 'name'>) => void;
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
                  show: { id: show.id, name: show.name },
                },
              ],
        })),
    }),
    { name: 'episodic-favourites', version: 1 },
  ),
);

export const useIsFavourite = (episodeId: number) =>
  useFavourites((state) => state.favourites.some((favourite) => favourite.id === episodeId));
