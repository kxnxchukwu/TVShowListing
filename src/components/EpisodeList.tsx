import EpisodeCard, { type EpisodeCardItem } from './EpisodeCard';

export const episodeGridClass =
  'flex flex-col gap-2.5 sm:grid sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] sm:gap-x-5 sm:gap-y-6';

interface EpisodeListProps {
  episodes: EpisodeCardItem[];
  /** Show which show each episode belongs to, for lists that mix shows. */
  showShowName?: boolean;
}

const EpisodeList = ({ episodes, showShowName = false }: EpisodeListProps) => (
  <ul className={episodeGridClass}>
    {episodes.map((episode) => (
      <EpisodeCard key={episode.id} episode={episode} showShowName={showShowName} />
    ))}
  </ul>
);

export default EpisodeList;
