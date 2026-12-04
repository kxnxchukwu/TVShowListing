import type { FavouriteEpisode } from '../stores/favourites';
import { useFavourites, useIsFavourite } from '../stores/favourites';

interface EpisodeListProps {
  episodes: FavouriteEpisode[];
}

const EpisodeCard = ({ episode }: { episode: FavouriteEpisode }) => {
  const isFavourite = useIsFavourite(episode.id);
  const toggleFavourite = useFavourites((state) => state.toggleFavourite);

  return (
    <section className="episode-box">
      {episode.image ? (
        <img src={episode.image.medium} alt={episode.name} />
      ) : (
        <div className="episode-image-missing">No image available</div>
      )}
      <div>{episode.name}</div>
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          Season: {episode.season} Number: {episode.number ?? 'Special'}
          <button type="button" onClick={() => toggleFavourite(episode, episode.show)}>
            {isFavourite ? 'Unfavourite' : 'Favourite'}
          </button>
        </div>
      </section>
    </section>
  );
};

const EpisodeList = ({ episodes }: EpisodeListProps) => (
  <>
    {episodes.map((episode) => (
      <EpisodeCard key={episode.id} episode={episode} />
    ))}
  </>
);

export default EpisodeList;
