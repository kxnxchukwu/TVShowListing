import { IState, IEpisode, Dispatch } from './interfaces';

export const fetchDataAction = async (dispatch: Dispatch) => {
  const URL = 'https://api.tvmaze.com/singlesearch/shows?q=girls&embed=episodes';
  const data = await fetch(URL);
  const dataJSON = await data.json();
  return dispatch({
    type: 'FETCH_DATA',
    payload: dataJSON._embedded.episodes,
  });
};

export const toggleFavAction = (state: IState, dispatch: Dispatch, episode: IEpisode): void => {
  const isFavourite = state.favourites.some((favourite) => favourite.id === episode.id);

  if (isFavourite) {
    dispatch({
      type: 'REMOVE_FAVOURITE',
      payload: state.favourites.filter((favourite) => favourite.id !== episode.id),
    });
  } else {
    dispatch({ type: 'ADD_FAVOURITE', payload: episode });
  }
};
