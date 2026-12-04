import EpisodeList from '../Components/EpisodeList';
import { useFavourites } from '../stores/favourites';

const FavPage = () => {
  const favourites = useFavourites((state) => state.favourites);

  if (favourites.length === 0) {
    return <p>No favourites yet. Tap Favourite on any episode to save it here.</p>;
  }

  return (
    <section className="episode-layout">
      <EpisodeList episodes={favourites} />
    </section>
  );
};

export default FavPage;
