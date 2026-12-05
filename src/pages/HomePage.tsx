import { useSearchParams } from 'react-router';
import EpisodeList from '../components/EpisodeList';
import PageHeading from '../components/PageHeading';
import SelectField from '../components/SelectField';
import StatusMessage from '../components/StatusMessage';
import { EpisodeGridSkeleton } from '../components/Skeletons';
import { TvIcon } from '../components/icons';
import {
  DEFAULT_REGION,
  SCHEDULE_REGIONS,
  findRegion,
  regionInSentence,
  useSchedule,
} from '../api/schedule';
import { usePreferences } from '../stores/preferences';
import { formatCalendarDate, formatClockTime, useCalendarDate } from '../lib/time';

const regionOptions = SCHEDULE_REGIONS.map((region) => ({ value: region.id, label: region.name }));

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const savedRegionId = usePreferences((state) => state.regionId);
  const setSavedRegionId = usePreferences((state) => state.setRegionId);
  // A shared link's country wins, then the last one picked here, then the UK.
  const region =
    findRegion(searchParams.get('country')) ?? findRegion(savedRegionId) ?? DEFAULT_REGION;
  const regionName = regionInSentence(region);
  const date = useCalendarDate(region.timeZone);
  const { data: schedule, isPending, isError, refetch } = useSchedule(region, date);

  const chooseRegion = (id: string) => {
    setSavedRegionId(id);
    setSearchParams({ country: id }, { replace: true });
  };

  return (
    <>
      <title>{`Episodic: on TV today in ${regionName}`}</title>
      <PageHeading
        aside={
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <SelectField
              id="region-select"
              label="Country"
              value={region.id}
              options={regionOptions}
              onChange={chooseRegion}
            />
            <span>
              {formatCalendarDate(date)} · {region.timeZoneName}
            </span>
          </div>
        }
      >
        On TV today
      </PageHeading>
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
          message={
            region.limitedListings
              ? `TVMaze only lists a few shows a day in ${regionName}, and none of them are on today. Try another country, or search for a show instead.`
              : `No series or entertainment shows are scheduled in ${regionName} today. Try searching for a show instead.`
          }
        />
      ) : (
        <EpisodeList
          showShowName
          episodes={schedule.map(({ show, airstamp, ...episode }) => ({
            ...episode,
            scheduledAt: formatClockTime(airstamp, region.timeZone),
            show: { id: show.id, name: show.name, image: show.image },
          }))}
        />
      )}
    </>
  );
};

export default HomePage;
