import EpisodeList from '../components/EpisodeList';
import PageHeading from '../components/PageHeading';
import StatusMessage from '../components/StatusMessage';
import { EpisodeGridSkeleton } from '../components/Skeletons';
import { TvIcon } from '../components/icons';
import { useTodaySchedule } from '../api/schedule';

const today = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
}).format(new Date());

const HomePage = () => {
  const { data: schedule, isPending, isError, refetch } = useTodaySchedule();

  return (
    <>
      <title>Episodic: on TV today</title>
      <PageHeading aside={`UK and Ireland · ${today}`}>On TV today</PageHeading>
      {isError ? (
        <StatusMessage
          kind="error"
          title="Couldn't load today's schedule"
          message="Check your connection and try again."
          onRetry={refetch}
        />
      ) : isPending || !schedule ? (
        <EpisodeGridSkeleton label="Loading today's schedule…" count={12} />
      ) : schedule.length === 0 ? (
        <StatusMessage
          kind="empty"
          icon={<TvIcon size={30} />}
          title="Nothing on today"
          message="No series or entertainment shows are scheduled in the UK or Ireland today. Try searching for a show instead."
        />
      ) : (
        <EpisodeList
          showShowName
          episodes={schedule.map(({ show, ...episode }) => ({
            ...episode,
            scheduledAt: episode.airtime,
            show: { id: show.id, name: show.name, image: show.image },
          }))}
        />
      )}
    </>
  );
};

export default HomePage;
