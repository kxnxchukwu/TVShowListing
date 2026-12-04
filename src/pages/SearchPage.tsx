import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import PageHeading from '../components/PageHeading';
import StatusMessage from '../components/StatusMessage';
import { ShowGridSkeleton } from '../components/Skeletons';
import { ImageIcon, SearchIcon } from '../components/icons';
import { showSearchQuery } from '../api/queries';
import { yearRange } from '../lib/text';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q')?.trim() ?? '';
  const { data: shows, isPending, isError, refetch } = useQuery(showSearchQuery(query));

  if (!query) {
    return (
      <>
        <title>Episodic: search</title>
        <PageHeading>Search</PageHeading>
        <StatusMessage
          kind="empty"
          icon={<SearchIcon size={30} />}
          title="Find a show"
          message="Type a show's name in the search box at the top of the page."
        />
      </>
    );
  }

  return (
    <>
      <title>{`Episodic: “${query}”`}</title>
      <PageHeading aside={shows && shows.length > 0 ? `${shows.length} shows` : undefined}>
        Results for “{query}”
      </PageHeading>
      {isError ? (
        <StatusMessage
          kind="error"
          title="Couldn't search for shows"
          message="Check your connection and try again."
          onRetry={refetch}
        />
      ) : isPending ? (
        <ShowGridSkeleton />
      ) : shows.length === 0 ? (
        <StatusMessage
          kind="empty"
          icon={<SearchIcon size={30} />}
          title={`No shows match “${query}”`}
          message="Check the spelling, or try fewer words."
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-6">
          {shows.map((show) => (
            <li key={show.id}>
              <Link to={`/shows/${show.id}`} className="group flex flex-col gap-2.5">
                <div className="aspect-2/3 overflow-hidden rounded-xl border border-line bg-raised">
                  {show.image ? (
                    <img
                      src={show.image.medium}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition motion-safe:group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center gap-2 text-xs text-ink-faint">
                      <ImageIcon size={28} />
                      No poster
                    </div>
                  )}
                </div>
                <span className="font-display leading-snug font-semibold group-hover:underline">
                  {show.name}
                </span>
              </Link>
              <p className="mt-0.5 text-[13px] text-ink-muted">
                {[yearRange(show), ...show.genres.slice(0, 2)].filter(Boolean).join(' · ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default SearchPage;
