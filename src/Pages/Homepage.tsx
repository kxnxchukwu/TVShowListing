import { useQuery } from '@tanstack/react-query';
import EpisodeList from '../Components/EpisodeList';
import { showByNameQuery } from '../api/queries';

const HomePage = () => {
  const { data: show, isPending, isError, refetch } = useQuery(showByNameQuery('girls'));

  if (isPending) return <p role="status">Loading episodes…</p>;

  if (isError) {
    return (
      <div role="alert">
        <p>Something went wrong while loading the episodes.</p>
        <button type="button" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  }

  const episodes = show._embedded.episodes.map((episode) => ({
    ...episode,
    show: { id: show.id, name: show.name },
  }));

  return (
    <section className="episode-layout">
      <EpisodeList episodes={episodes} />
    </section>
  );
};

export default HomePage;
