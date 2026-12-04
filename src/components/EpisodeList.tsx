import { Link } from 'react-router';
import { episodeLabel } from '../lib/text';
import type { FavouriteEpisode } from '../stores/favourites';
import { useFavourites, useIsFavourite } from '../stores/favourites';

export interface EpisodeListItem extends FavouriteEpisode {
  /** "20:00", shown only in schedule listings. */
  scheduledAt?: string;
}

interface EpisodeListProps {
  episodes: EpisodeListItem[];
  /** Show which show each episode belongs to, for lists that mix shows. */
  showShowName?: boolean;
}

const EpisodeCard = ({
  episode,
  showShowName,
}: {
  episode: EpisodeListItem;
  showShowName: boolean;
}) => {
  const isFavourite = useIsFavourite(episode.id);
  const toggleFavourite = useFavourites((state) => state.toggleFavourite);

  return (
    <li className="episode-box">
      {episode.image ? (
        <img src={episode.image.medium} alt="" loading="lazy" />
      ) : (
        <div className="episode-image-missing">No image available</div>
      )}
      {episode.scheduledAt && <p className="episode-airtime">{episode.scheduledAt}</p>}
      {showShowName && (
        <p className="episode-show">
          <Link to={`/shows/${episode.show.id}`}>{episode.show.name}</Link>
        </p>
      )}
      <p className="episode-label">{episodeLabel(episode.season, episode.number)}</p>
      <h3 className="episode-name">{episode.name}</h3>
      <button
        type="button"
        aria-pressed={isFavourite}
        aria-label={`${isFavourite ? 'Remove' : 'Add'} ${episode.name} ${isFavourite ? 'from' : 'to'} favourites`}
        onClick={() => toggleFavourite(episode, episode.show)}
      >
        {isFavourite ? 'Unfavourite' : 'Favourite'}
      </button>
    </li>
  );
};

const EpisodeList = ({ episodes, showShowName = false }: EpisodeListProps) => (
  <ul className="episode-layout">
    {episodes.map((episode) => (
      <EpisodeCard key={episode.id} episode={episode} showShowName={showShowName} />
    ))}
  </ul>
);

export default EpisodeList;
