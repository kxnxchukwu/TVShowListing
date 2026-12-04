import type { ReactNode } from 'react';

const PageHeading = ({ children, aside }: { children: ReactNode; aside?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 sm:mb-8">
    <h1 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
      {children}
    </h1>
    {aside && <div className="text-sm text-ink-muted">{aside}</div>}
  </div>
);

export default PageHeading;
