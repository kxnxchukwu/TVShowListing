import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import StatusMessage from '../components/StatusMessage';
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
        <h1>Search</h1>
        <StatusMessage kind="empty" message="Type a show's name in the search box to find it." />
      </>
    );
  }

  return (
    <>
      <title>{`Episodic: “${query}”`}</title>
      <h1>Results for “{query}”</h1>
      {isError ? (
        <StatusMessage kind="error" message="Couldn't search for shows." onRetry={refetch} />
      ) : isPending ? (
        <StatusMessage kind="loading" message="Searching…" />
      ) : shows.length === 0 ? (
        <StatusMessage kind="empty" message={`No shows match “${query}”.`} />
      ) : (
        <ul className="show-results">
          {shows.map((show) => (
            <li key={show.id}>
              <Link to={`/shows/${show.id}`}>
                {show.image ? (
                  <img src={show.image.medium} alt="" loading="lazy" />
                ) : (
                  <div className="poster-missing">No poster</div>
                )}
                <span className="show-name">{show.name}</span>
              </Link>
              <p className="show-meta">
                {[yearRange(show.premiered, show.ended), ...show.genres]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default SearchPage;
