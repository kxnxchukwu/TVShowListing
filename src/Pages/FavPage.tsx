import { useContext } from 'react';
import EpisodeList from '../Components/EpisodeList';
import { Store } from '../Store';
import { toggleFavAction } from '../Actions';
import { IFaveProps } from '../interfaces';

const FavPage = () => {
  const { state, dispatch } = useContext(Store);
  const props: IFaveProps = {
    episodes: state.favourites,
    store: { state, dispatch },
    toggleFavAction,
    favourites: state.favourites,
  };

  return (
    <section className="episode-layout">
      <EpisodeList {...props} />
    </section>
  );
};

export default FavPage;
