import { useLayoutEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router';
import EpisodeList from '../components/EpisodeList';
import StatusMessage from '../components/StatusMessage';
import { ShowPageSkeleton } from '../components/Skeletons';
import { ChevronDownIcon, ImageIcon, TvIcon } from '../components/icons';
import NotFoundPage from './NotFoundPage';
import { showQuery } from '../api/queries';
import { ApiError } from '../api/tvmaze';
import { stripHtml, yearRange } from '../lib/text';

/** Past this many seasons, buttons take up too much room, so a dropdown is used instead. */
const MAX_SEASON_BUTTONS = 10;

const seasonButtonClass = (selected: boolean) =>
  `min-h-11 shrink-0 cursor-pointer rounded-full border px-4.5 text-sm font-semibold ${
    selected
      ? 'border-accent bg-accent text-on-accent'
      : 'border-line-strong bg-surface text-ink-soft hover:text-ink'
  }`;

interface SeasonButtonsProps {
  seasons: number[];
  selected: number;
  onSelect: (season: number) => void;
}

/** A row of season buttons. On phones the row scrolls sideways, so the selected one is kept in view. */
const SeasonButtons = ({ seasons, selected, onSelect }: SeasonButtonsProps) => {
  const rowRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const button = row?.querySelector('[aria-pressed="true"]');
    if (!row || !button) return;
    // Centre the button by scrolling the row only, never the page.
    const rowBox = row.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    row.scrollLeft += buttonBox.left - rowBox.left - (rowBox.width - buttonBox.width) / 2;
  }, [selected]);

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label="Seasons"
      className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {seasons.map((number) => (
        <button
          key={number}
          type="button"
          aria-pressed={number === selected}
          onClick={() => onSelect(number)}
          className={seasonButtonClass(number === selected)}
        >
          Season {number}
        </button>
      ))}
    </div>
  );
};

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
    return (
      <StatusMessage
        kind="error"
        title="Couldn't load this show"
        message="Check your connection and try again."
        onRetry={refetch}
      />
    );
  }
  if (isPending) return <ShowPageSkeleton />;

  const episodes = show._embedded.episodes;
  const seasons = [...new Set(episodes.map((episode) => episode.season))].sort((a, b) => a - b);
  const requested = Number(searchParams.get('season'));
  // Running shows open on their latest season, finished ones on the first.
  const defaultSeason = (show.status === 'Running' ? seasons.at(-1) : seasons[0]) ?? 1;
  const season = seasons.includes(requested) ? requested : defaultSeason;
  const selectSeason = (number: number) =>
    setSearchParams({ season: String(number) }, { replace: true });
  const seasonEpisodes = episodes
    .filter((episode) => episode.season === season)
    .map((episode) => ({
      ...episode,
      show: { id: show.id, name: show.name, image: show.image },
    }));

  const details = [
    yearRange(show),
    `${seasons.length} ${seasons.length === 1 ? 'season' : 'seasons'}`,
    show.rating.average ? `Rated ${show.rating.average}/10` : null,
    ...show.genres,
  ].filter((detail): detail is string => Boolean(detail));
  const summary = stripHtml(show.summary);

  return (
    <>
      <title>{`Episodic: ${show.name}`}</title>
      <section className="flex flex-wrap items-end gap-4 sm:gap-8">
        <div className="aspect-2/3 w-24 shrink-0 overflow-hidden rounded-xl border border-line-strong bg-raised sm:w-44">
          {show.image ? (
            <img src={show.image.medium} alt="" className="size-full object-cover" />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-xs text-ink-faint">
              <ImageIcon size={28} />
              <span className="hidden sm:inline">No poster</span>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 basis-52 flex-col gap-2.5 sm:gap-3.5">
          <h1 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
            {show.name}
          </h1>
          <ul aria-label="Show details" className="flex flex-wrap gap-2">
            {details.map((detail) => (
              <li
                key={detail}
                className="rounded-full bg-raised px-3 py-1 text-[13px] text-ink-soft"
              >
                {detail}
              </li>
            ))}
          </ul>
        </div>
        {summary && <p className="w-full max-w-[65ch] text-ink-soft sm:text-base">{summary}</p>}
      </section>

      {seasons.length === 0 ? (
        <div className="mt-8">
          <StatusMessage
            kind="empty"
            icon={<TvIcon size={30} />}
            title="No episodes yet"
            message="TVMaze has no episodes listed for this show yet."
          />
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 sm:mt-10">
            {seasons.length > MAX_SEASON_BUTTONS ? (
              <div className="relative">
                <label htmlFor="season-select" className="sr-only">
                  Season
                </label>
                <select
                  id="season-select"
                  value={season}
                  onChange={(event) => selectSeason(Number(event.target.value))}
                  className="min-h-11 cursor-pointer appearance-none rounded-full border border-line-strong bg-surface pr-11 pl-4.5 text-sm font-semibold text-ink"
                >
                  {seasons.map((number) => (
                    <option key={number} value={number}>
                      Season {number}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  size={18}
                  className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-muted"
                />
              </div>
            ) : (
              <SeasonButtons seasons={seasons} selected={season} onSelect={selectSeason} />
            )}
            <p className="text-sm text-ink-muted">
              {seasonEpisodes.length} {seasonEpisodes.length === 1 ? 'episode' : 'episodes'}
            </p>
          </div>
          <div className="mt-4 sm:mt-6">
            <EpisodeList episodes={seasonEpisodes} />
          </div>
        </>
      )}
    </>
  );
};

export default ShowPage;
