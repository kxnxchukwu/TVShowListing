import { Link } from 'react-router';
import EpisodeList from '../components/EpisodeList';
import { useFavourites } from '../stores/favourites';

const FavouritesPage = () => {
  const favourites = useFavourites((state) => state.favourites);

  return (
    <>
      <title>Episodic: favourites</title>
      <h1>Favourites</h1>
      {favourites.length === 0 ? (
        <div className="status status-empty">
          <p>No favourites yet. Tap Favourite on any episode to save it here.</p>
          <Link to="/">Browse today's episodes</Link>
        </div>
      ) : (
        <EpisodeList episodes={favourites} showShowName />
      )}
    </>
  );
};

export default FavouritesPage;
