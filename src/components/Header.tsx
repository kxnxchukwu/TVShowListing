import type { FormEvent } from 'react';
import { NavLink, useNavigate, useSearchParams } from 'react-router';
import { useFavourites } from '../stores/favourites';

const Header = () => {
  const favouriteCount = useFavourites((state) => state.favourites.length);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    if (query) navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="header">
      <NavLink to="/" className="logo">
        Episodic
      </NavLink>
      <form role="search" className="search" onSubmit={handleSearch}>
        <label htmlFor="search-input" className="visually-hidden">
          Search for a show
        </label>
        <input
          id="search-input"
          type="search"
          name="q"
          placeholder="Search for a show"
          defaultValue={searchParams.get('q') ?? ''}
          key={searchParams.get('q') ?? ''}
        />
      </form>
      <nav aria-label="Main">
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/favourites">Favourites ({favouriteCount})</NavLink>
      </nav>
    </header>
  );
};

export default Header;
