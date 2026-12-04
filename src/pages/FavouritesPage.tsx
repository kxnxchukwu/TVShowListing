import EpisodeList from '../components/EpisodeList';
import PageHeading from '../components/PageHeading';
import StatusMessage from '../components/StatusMessage';
import { HeartIcon } from '../components/icons';
import { useFavourites } from '../stores/favourites';

const FavouritesPage = () => {
  const favourites = useFavourites((state) => state.favourites);
  const count = favourites.length;

  return (
    <>
      <title>Episodic: favourites</title>
      <PageHeading
        aside={count > 0 ? `${count} ${count === 1 ? 'episode' : 'episodes'}` : undefined}
      >
        Favourites
      </PageHeading>
      {count === 0 ? (
        <StatusMessage
          kind="empty"
          icon={<HeartIcon size={30} />}
          title="No favourites yet"
          message="Tap the heart on any episode to save it here. Your favourites stay on this device, even after you close the page."
          action={{ to: '/', label: 'Browse episodes' }}
        />
      ) : (
        <EpisodeList episodes={favourites} showShowName />
      )}
    </>
  );
};

export default FavouritesPage;
