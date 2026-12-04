import { useContext, useEffect } from 'react';
import EpisodeList from '../Components/EpisodeList';
import { Store } from '../Store';
import { IEpisodeProps } from '../interfaces';
import { fetchDataAction, toggleFavAction } from '../Actions';

const HomePage = () => {
  const { state, dispatch } = useContext(Store);

  useEffect(() => {
    if (state.episodes.length === 0) fetchDataAction(dispatch);
  }, [state.episodes.length, dispatch]);

  const props: IEpisodeProps = {
    episodes: state.episodes,
    store: { state, dispatch },
    toggleFavAction,
    favourites: state.favourites,
  };

  return (
    <>
      <section className="episode-layout">
        <EpisodeList {...props} />
      </section>
    </>
  );
};

export default HomePage;
