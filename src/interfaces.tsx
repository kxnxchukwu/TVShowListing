export interface IState {
  episodes: Array<IEpisode>;
  favourites: Array<IEpisode>;
}

export type IAction =
  | { type: 'FETCH_DATA'; payload: IEpisode[] }
  | { type: 'ADD_FAVOURITE'; payload: IEpisode }
  | { type: 'REMOVE_FAVOURITE'; payload: IEpisode[] };

export type Dispatch = (action: IAction) => void;

export interface IEpisode {
  airdate: string;
  airstamp: string;
  airtime: string;
  id: number;
  image: { medium: string; original: string } | null;
  name: string;
  number: number;
  runtime: number;
  season: number;
  summary: string;
  url: string;
}

export interface IEpisodeProps {
  episodes: Array<IEpisode>;
  store: { state: IState; dispatch: Dispatch };
  toggleFavAction: (state: IState, dispatch: Dispatch, episode: IEpisode) => void;
  favourites: Array<IEpisode>;
}

export interface IFaveProps {
  episodes: Array<IEpisode>;
  store: { state: IState; dispatch: Dispatch };
  toggleFavAction: (state: IState, dispatch: Dispatch, episode: IEpisode) => void;
  favourites: Array<IEpisode>;
}
