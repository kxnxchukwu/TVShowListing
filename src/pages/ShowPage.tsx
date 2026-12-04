import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router';
import EpisodeList from '../components/EpisodeList';
import StatusMessage from '../components/StatusMessage';
import NotFoundPage from './NotFoundPage';
import { showQuery } from '../api/queries';
import { ApiError } from '../api/tvmaze';
import { stripHtml, yearRange } from '../lib/text';

const ShowPage = () => {
  const { id } = useParams();
  const showId = Number(id);
  const validId = Number.isInteger(showId) && showId > 0;
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    data: show,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    ...showQuery(showId),
    enabled: validId,
  });

  if (!validId || (error instanceof ApiError && error.status === 404)) return <NotFoundPage />;
  if (isError) {
    return <StatusMessage kind="error" message="Couldn't load this show." onRetry={refetch} />;
  }
  if (isPending) return <StatusMessage kind="loading" message="Loading show…" />;

  const episodes = show._embedded.episodes;
  const seasons = [...new Set(episodes.map((episode) => episode.season))].sort((a, b) => a - b);
  const requested = Number(searchParams.get('season'));
  // Running shows open on their latest season, finished ones on the first.
  const defaultSeason = (show.status === 'Running' ? seasons.at(-1) : seasons[0]) ?? 1;
  const season = seasons.includes(requested) ? requested : defaultSeason;
  const seasonEpisodes = episodes
    .filter((episode) => episode.season === season)
    .map((episode) => ({ ...episode, show: { id: show.id, name: show.name } }));

  return (
    <>
      <title>{`Episodic: ${show.name}`}</title>
      <section className="show-banner">
        {show.image ? (
          <img src={show.image.medium} alt="" />
        ) : (
          <div className="poster-missing">No poster</div>
        )}
        <div>
          <h1>{show.name}</h1>
          <p className="show-meta">
            {[
              yearRange(show),
              `${seasons.length} ${seasons.length === 1 ? 'season' : 'seasons'}`,
              ...show.genres,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p>{stripHtml(show.summary)}</p>
        </div>
      </section>

      {seasons.length > 0 ? (
        <>
          <div role="group" aria-label="Seasons" className="season-tabs">
            {seasons.map((number) => (
              <button
                key={number}
                type="button"
                aria-pressed={number === season}
                onClick={() => setSearchParams({ season: String(number) }, { replace: true })}
              >
                Season {number}
              </button>
            ))}
          </div>
          <p className="episode-count">
            {seasonEpisodes.length} {seasonEpisodes.length === 1 ? 'episode' : 'episodes'}
          </p>
          <EpisodeList episodes={seasonEpisodes} />
        </>
      ) : (
        <StatusMessage kind="empty" message="TVMaze has no episodes listed for this show yet." />
      )}
    </>
  );
};

export default ShowPage;
