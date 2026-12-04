import type { FormEvent } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router';
import { useFavourites } from '../stores/favourites';
import { HeartIcon, SearchIcon, TvIcon } from './icons';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center gap-2 px-3 text-[15px] ${
    isActive
      ? 'font-semibold text-ink shadow-[inset_0_-2px_0_var(--color-accent)]'
      : 'font-medium text-ink-soft hover:text-ink'
  }`;

const Header = () => {
  const favouriteCount = useFavourites((state) => state.favourites.length);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    if (query) navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  // Hidden at zero: an empty badge adds noise without telling anyone anything.
  // The number is hidden from screen readers, which hear "Favourites, 2 saved" instead.
  const countBadge = favouriteCount > 0 && (
    <span
      aria-hidden="true"
      className="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-on-accent"
    >
      {favouriteCount}
    </span>
  );

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-ground/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2.5 px-4 py-2 sm:px-6 sm:py-3">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2.5 font-display text-lg font-bold tracking-tight"
        >
          <TvIcon size={24} className="text-accent" />
          Episodic
        </Link>

        <Link
          to="/favourites"
          aria-label={`Favourites, ${favouriteCount} saved`}
          className="relative ml-auto flex size-11 items-center justify-center rounded-full bg-surface sm:hidden"
        >
          <HeartIcon />
          <span className="absolute -top-0.5 -right-0.5">{countBadge}</span>
        </Link>

        <form
          role="search"
          onSubmit={handleSearch}
          className="relative order-last w-full sm:order-none sm:w-auto sm:max-w-md sm:flex-1"
        >
          <label htmlFor="search-input" className="sr-only">
            Search for a show
          </label>
          <SearchIcon
            size={18}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-faint"
          />
          <input
            id="search-input"
            type="search"
            name="q"
            placeholder="Search for a show"
            defaultValue={searchParams.get('q') ?? ''}
            key={searchParams.get('q') ?? ''}
            className="h-11 w-full rounded-full border border-line-strong bg-surface pr-4 pl-10.5 text-base text-ink placeholder:text-ink-faint sm:text-[15px]"
          />
        </form>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-2 sm:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/favourites" className={navLinkClass}>
            <HeartIcon size={18} />
            Favourites
            <span className="sr-only">, {favouriteCount} saved</span>
            {countBadge}
          </NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;
