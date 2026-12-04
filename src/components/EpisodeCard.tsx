import { Link } from 'react-router';
import { episodeLabel } from '../lib/text';
import type { FavouriteEpisode } from '../stores/favourites';
import { useFavourites, useIsFavourite } from '../stores/favourites';
import { HeartIcon, NoImageIcon } from './icons';

export interface EpisodeCardItem extends FavouriteEpisode {
  /** "20:00", shown only in schedule listings. */
  scheduledAt?: string;
}

interface EpisodeCardProps {
  episode: EpisodeCardItem;
  /** Show which show the episode belongs to, for lists that mix shows. */
  showShowName: boolean;
}

const EpisodeCard = ({ episode, showShowName }: EpisodeCardProps) => {
  const isFavourite = useIsFavourite(episode.id);
  const toggleFavourite = useFavourites((state) => state.toggleFavourite);
  // Schedule episodes rarely have their own still, so fall back to the show's poster.
  const image = episode.image ?? episode.show.image ?? null;
  const usesPoster = !episode.image && Boolean(image);

  const details = [
    episode.scheduledAt,
    episodeLabel(episode.season, episode.number),
    episode.runtime ? `${episode.runtime} min` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <li className="group relative flex items-center gap-3 rounded-xl border border-line bg-surface p-2 transition motion-safe:hover:shadow-[0_10px_28px_rgba(0,0,0,0.45)] sm:flex-col sm:items-stretch sm:gap-0 sm:overflow-hidden sm:p-0 motion-safe:sm:hover:-translate-y-0.5">
      <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-raised sm:w-full sm:rounded-none">
        {image ? (
          <img
            src={image.medium}
            alt=""
            loading="lazy"
            className={`size-full ${usesPoster ? 'object-cover object-top' : 'object-cover'}`}
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1.5 text-xs text-ink-faint">
            <NoImageIcon size={24} />
            <span className="hidden sm:inline">No image available</span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:px-3.5 sm:pt-3 sm:pb-4">
        {showShowName && (
          <Link
            to={`/shows/${episode.show.id}`}
            className="truncate text-[13px] font-semibold text-accent-soft hover:underline"
          >
            {episode.show.name}
          </Link>
        )}
        <h3 className="truncate font-display text-[15px] leading-snug font-semibold sm:text-[17px]">
          {episode.name}
        </h3>
        <p className="text-xs text-ink-muted sm:text-[13px]">{details}</p>
      </div>

      <button
        type="button"
        aria-pressed={isFavourite}
        aria-label={`${isFavourite ? 'Remove' : 'Add'} ${episode.name} ${isFavourite ? 'from' : 'to'} favourites`}
        onClick={() => toggleFavourite(episode, episode.show)}
        className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full sm:absolute sm:top-2 sm:right-2 sm:bg-ground/75 ${
          isFavourite ? 'text-accent' : 'text-ink-muted hover:text-ink sm:text-ink'
        }`}
      >
        <HeartIcon filled={isFavourite} />
      </button>
    </li>
  );
};

export default EpisodeCard;
