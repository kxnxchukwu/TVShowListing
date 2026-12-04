import { createContext, useReducer, type ReactNode } from 'react';
import { IState, IAction, Dispatch } from './interfaces';

const initialState: IState = {
  episodes: [],
  favourites: [],
};

export const Store = createContext<{ state: IState; dispatch: Dispatch }>({
  state: initialState,
  dispatch: () => {},
});

const reducer = (state: IState, action: IAction): IState => {
  switch (action.type) {
    case 'FETCH_DATA':
      return { ...state, episodes: action.payload };
    case 'ADD_FAVOURITE':
      return { ...state, favourites: [...state.favourites, action.payload] };
    case 'REMOVE_FAVOURITE':
      return { ...state, favourites: action.payload };
    default:
      return state;
  }
};

export const StoreProvider = (props: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <Store.Provider value={{ state, dispatch }}>{props.children}</Store.Provider>;
};
