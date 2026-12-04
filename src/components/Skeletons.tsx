import { episodeGridClass } from './EpisodeList';

const block = 'bg-raised motion-safe:animate-pulse';

/** Screen-reader text for a loading region; the skeleton itself is hidden from them. */
const LoadingText = ({ label }: { label: string }) => (
  <p role="status" className="sr-only">
    {label}
  </p>
);

export const EpisodeGridSkeleton = ({ label, count = 8 }: { label?: string; count?: number }) => (
  <>
    {label && <LoadingText label={label} />}
    <ul aria-hidden="true" className={episodeGridClass}>
      {Array.from({ length: count }, (_, index) => (
        <li
          key={index}
          className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2 sm:flex-col sm:items-stretch sm:gap-0 sm:overflow-hidden sm:p-0"
        >
          <div
            className={`${block} aspect-video w-28 shrink-0 rounded-lg sm:w-full sm:rounded-none`}
          />
          <div className="flex flex-1 flex-col gap-2.5 sm:p-3.5">
            <div className={`${block} h-3 w-1/3 rounded-md`} />
            <div className={`${block} h-4 w-4/5 rounded-md`} />
            <div className={`${block} h-3 w-1/4 rounded-md`} />
          </div>
        </li>
      ))}
    </ul>
  </>
);

export const ShowPageSkeleton = () => (
  <>
    <LoadingText label="Loading show…" />
    <div aria-hidden="true">
      <div className="flex flex-wrap items-end gap-4 sm:gap-8">
        <div className={`${block} aspect-2/3 w-24 rounded-xl sm:w-44`} />
        <div className="flex min-w-0 flex-1 basis-52 flex-col gap-4">
          <div className={`${block} h-10 w-3/5 rounded-md`} />
          <div className="flex gap-2">
            <div className={`${block} h-6.5 w-20 rounded-full`} />
            <div className={`${block} h-6.5 w-20 rounded-full`} />
            <div className={`${block} h-6.5 w-16 rounded-full`} />
          </div>
          <div className={`${block} h-3.5 w-11/12 max-w-xl rounded-md`} />
          <div className={`${block} h-3.5 w-3/4 max-w-md rounded-md`} />
        </div>
      </div>
      <div className="mt-8 flex gap-2 border-b border-line pb-4 sm:mt-10">
        <div className={`${block} h-11 w-26 rounded-full`} />
        <div className={`${block} h-11 w-26 rounded-full`} />
        <div className={`${block} h-11 w-26 rounded-full`} />
      </div>
    </div>
    <div className="mt-6">
      <EpisodeGridSkeleton />
    </div>
  </>
);

export const ShowGridSkeleton = () => (
  <>
    <LoadingText label="Searching…" />
    <ul
      aria-hidden="true"
      className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-6"
    >
      {Array.from({ length: 10 }, (_, index) => (
        <li key={index} className="flex flex-col gap-2.5">
          <div className={`${block} aspect-2/3 w-full rounded-xl`} />
          <div className={`${block} h-4 w-3/4 rounded-md`} />
          <div className={`${block} h-3 w-1/2 rounded-md`} />
        </li>
      ))}
    </ul>
  </>
);
