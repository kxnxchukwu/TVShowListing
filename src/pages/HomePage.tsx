import EpisodeList from '../components/EpisodeList';
import StatusMessage from '../components/StatusMessage';
import { useTodaySchedule } from '../api/schedule';

const HomePage = () => {
  const { data: schedule, isPending, isError, refetch } = useTodaySchedule();

  return (
    <>
      <title>Episodic: on TV today</title>
      <h1>On TV today in the UK and Ireland</h1>
      {isError ? (
        <StatusMessage kind="error" message="Couldn't load today's schedule." onRetry={refetch} />
      ) : isPending || !schedule ? (
        <StatusMessage kind="loading" message="Loading today's schedule…" />
      ) : schedule.length === 0 ? (
        <StatusMessage
          kind="empty"
          message="No series or entertainment shows are scheduled in the UK or Ireland today."
        />
      ) : (
        <EpisodeList
          showShowName
          episodes={schedule.map(({ show, ...episode }) => ({
            ...episode,
            scheduledAt: episode.airtime,
            show: { id: show.id, name: show.name },
          }))}
        />
      )}
    </>
  );
};

export default HomePage;
