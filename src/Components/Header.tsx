import { useFavourites } from '../stores/favourites';
import { Link } from 'react-router';

const Header = () => {
  const favouriteCount = useFavourites((state) => state.favourites.length);
  return (
    <>
      <header className="header">
        <div>
          <h1>Episodic</h1>
          <p>Pick your favourite episode!</p>
        </div>
        <div>
          <Link to="/">Home</Link>
          <Link to="/faves">
            <h3>{`You have ${favouriteCount} Favourites`}</h3>
          </Link>
        </div>
      </header>
    </>
  );
};

export default Header;
