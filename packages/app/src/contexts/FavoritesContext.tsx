import React, { createContext, useContext, useState, useEffect, useRef, useMemo, ReactNode } from 'react';
import {
  addGameToFavoriteList,
  createFavoriteList,
  deleteFavoriteList,
  favoriteIds,
  getActiveList,
  listsForGame,
  loadFavoriteLists,
  moveGameBetweenLists,
  removeGameFromAllLists,
  removeGameFromFavoriteList,
  renameFavoriteList,
  reorderFavoriteLists,
  reorderGamesInList,
  saveFavoriteLists,
  setActiveFavoriteList,
  toggleGameInFavoriteList,
  type FavoriteList,
  type FavoriteListsState,
} from '../services/favoriteLists';

interface FavoritesContextType {
  /** Union of every collection, de-duplicated, in collection order. */
  favorites: string[];
  lists: FavoriteList[];
  activeListId: string;
  activeList: FavoriteList;
  addFavorite: (gameId: string) => void;
  removeFavorite: (gameId: string) => void;
  isFavorite: (gameId: string) => boolean;
  toggleFavorite: (gameId: string) => void;
  getFavoritesCount: () => number;
  createList: (name: string) => string;
  renameList: (listId: string, name: string) => void;
  deleteList: (listId: string) => boolean;
  reorderLists: (from: number, to: number) => void;
  setActiveList: (listId: string) => void;
  moveGameToList: (gameId: string, listId: string) => void;
  removeGameFromList: (gameId: string, listId: string) => void;
  toggleGameInList: (gameId: string, listId: string) => void;
  reorderGames: (listId: string, from: number, to: number) => void;
  getListsForGame: (gameId: string) => FavoriteList[];
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

interface FavoritesProviderProps {
  children: ReactNode;
}

export const FavoritesProvider: React.FC<FavoritesProviderProps> = ({ children }) => {
  // Lazy init migrates `lightgame-favorites` before StrictMode's save effect.
  const [state, setState] = useState<FavoriteListsState>(() => loadFavoriteLists());
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveFavoriteLists(state);
  }, [state]);

  const commit = (next: FavoriteListsState) => {
    stateRef.current = next;
    setState(next);
  };

  const favorites = useMemo(() => favoriteIds(state), [state]);
  const activeList = useMemo(() => getActiveList(state), [state]);

  const addFavorite = (gameId: string) => {
    commit(addGameToFavoriteList(stateRef.current, gameId, stateRef.current.activeListId));
  };

  const removeFavorite = (gameId: string) => {
    commit(removeGameFromAllLists(stateRef.current, gameId));
  };

  const isFavorite = (gameId: string) => favoriteIds(stateRef.current).includes(gameId);

  const toggleFavorite = (gameId: string) => {
    const current = stateRef.current;
    if (favoriteIds(current).includes(gameId)) {
      commit(removeGameFromAllLists(current, gameId));
    } else {
      commit(addGameToFavoriteList(current, gameId, current.activeListId));
    }
  };

  const getFavoritesCount = () => favoriteIds(stateRef.current).length;

  const createList = (name: string) => {
    const next = createFavoriteList(stateRef.current, name);
    commit(next);
    return next.activeListId;
  };

  const renameList = (listId: string, name: string) => {
    commit(renameFavoriteList(stateRef.current, listId, name));
  };

  const deleteList = (listId: string) => {
    const current = stateRef.current;
    const next = deleteFavoriteList(current, listId);
    if (next === current) return false;
    commit(next);
    return true;
  };

  const reorderLists = (from: number, to: number) => {
    commit(reorderFavoriteLists(stateRef.current, from, to));
  };

  const setActiveList = (listId: string) => {
    commit(setActiveFavoriteList(stateRef.current, listId));
  };

  const moveGameToList = (gameId: string, listId: string) => {
    commit(moveGameBetweenLists(stateRef.current, gameId, stateRef.current.activeListId, listId));
  };

  const removeGameFromList = (gameId: string, listId: string) => {
    commit(removeGameFromFavoriteList(stateRef.current, gameId, listId));
  };

  const toggleGameInList = (gameId: string, listId: string) => {
    commit(toggleGameInFavoriteList(stateRef.current, gameId, listId));
  };

  const reorderGames = (listId: string, from: number, to: number) => {
    commit(reorderGamesInList(stateRef.current, listId, from, to));
  };

  const getListsForGame = (gameId: string) => listsForGame(stateRef.current, gameId);

  const value: FavoritesContextType = {
    favorites,
    lists: state.lists,
    activeListId: state.activeListId,
    activeList,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    getFavoritesCount,
    createList,
    renameList,
    deleteList,
    reorderLists,
    setActiveList,
    moveGameToList,
    removeGameFromList,
    toggleGameInList,
    reorderGames,
    getListsForGame,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = (): FavoritesContextType => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
