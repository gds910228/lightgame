import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LIST_ID,
  FAVORITE_LIST_LIMIT,
  FAVORITE_LISTS_KEY,
  LEGACY_FAVORITES_KEY,
  addGameToFavoriteList,
  createFavoriteList,
  defaultFavoriteListsState,
  deleteFavoriteList,
  favoriteIds,
  getActiveList,
  listsForGame,
  loadFavoriteLists,
  moveGameBetweenLists,
  removeGameFromAllLists,
  reorderFavoriteLists,
  reorderGamesInList,
  renameFavoriteList,
  sanitizeFavoriteLists,
  saveFavoriteLists,
  setActiveFavoriteList,
  toggleGameInFavoriteList,
} from '../favoriteLists';
import type { StorageLike } from '../storage';

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { snapshot: () => Record<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
    snapshot: () => Object.fromEntries(data),
  };
}

const base = () => defaultFavoriteListsState(100);

describe('legacy migration', () => {
  it('migrates the old flat array into the default collection without losing ids', () => {
    const storage = memoryStorage({ [LEGACY_FAVORITES_KEY]: JSON.stringify(['a', 'b', 'a', 42]) });
    const state = loadFavoriteLists(storage, 200);
    expect(state.lists).toHaveLength(1);
    expect(state.lists[0].id).toBe(DEFAULT_LIST_ID);
    expect(state.lists[0].gameIds).toEqual(['a', 'b']);
    expect(favoriteIds(state)).toEqual(['a', 'b']);
    expect(JSON.parse(storage.getItem(FAVORITE_LISTS_KEY) || 'null')?.version).toBe(1);
    expect(storage.getItem(LEGACY_FAVORITES_KEY)).toBeNull();
  });

  it('repairs an empty new state from a still-present legacy list', () => {
    const storage = memoryStorage({
      [FAVORITE_LISTS_KEY]: JSON.stringify(base()),
      [LEGACY_FAVORITES_KEY]: JSON.stringify(['legacy-1', 'legacy-2']),
    });
    const state = loadFavoriteLists(storage, 300);
    expect(state.lists[0].gameIds).toEqual(['legacy-1', 'legacy-2']);
    expect(storage.getItem(LEGACY_FAVORITES_KEY)).toBeNull();
  });

  it('does not resurrect removed favorites when new state already has data', () => {
    const state = base();
    state.lists[0].gameIds = ['kept'];
    const storage = memoryStorage({
      [FAVORITE_LISTS_KEY]: JSON.stringify(state),
      [LEGACY_FAVORITES_KEY]: JSON.stringify(['removed']),
    });
    const loaded = loadFavoriteLists(storage, 400);
    expect(loaded.lists[0].gameIds).toEqual(['kept']);
    expect(storage.getItem(LEGACY_FAVORITES_KEY)).toBeNull();
  });

  it('falls back to legacy migration when the new payload is corrupt', () => {
    const storage = memoryStorage({
      [FAVORITE_LISTS_KEY]: '{broken',
      [LEGACY_FAVORITES_KEY]: JSON.stringify(['x']),
    });
    expect(loadFavoriteLists(storage, 500).lists[0].gameIds).toEqual(['x']);
  });

  it('creates an empty default collection when there is no data at all', () => {
    const state = loadFavoriteLists(memoryStorage(), 600);
    expect(state.lists).toHaveLength(1);
    expect(state.lists[0].name).toBe('My Favorites');
    expect(state.lists[0].gameIds).toEqual([]);
  });
});

describe('collection management', () => {
  it('creates uniquely named collections and activates the new one', () => {
    let state = createFavoriteList(base(), 'Co-op', 1000);
    state = createFavoriteList(state, 'Co-op', 2000);
    expect(state.lists).toHaveLength(3);
    expect(state.lists[1].name).toBe('Co-op');
    expect(state.lists[2].name).toBe('Co-op (2)');
    expect(state.activeListId).toBe(state.lists[2].id);
    expect(new Set(state.lists.map((list) => list.id)).size).toBe(3);
  });

  it('caps the number of collections', () => {
    let state = base();
    for (let index = 0; index < FAVORITE_LIST_LIMIT + 3; index += 1) {
      state = createFavoriteList(state, `List ${index}`, 1000 + index);
    }
    expect(state.lists).toHaveLength(FAVORITE_LIST_LIMIT);
  });

  it('renames without creating duplicate names', () => {
    let state = createFavoriteList(base(), 'One', 1000);
    state = createFavoriteList(state, 'Two', 2000);
    state = renameFavoriteList(state, state.lists[1].id, 'Two', 3000);
    expect(state.lists[1].name).toBe('Two (2)');
    state = renameFavoriteList(state, state.lists[1].id, '   ', 4000);
    expect(state.lists[1].name).toBe('Untitled list');
  });

  it('deletes a collection and moves its games to the default collection', () => {
    let state = createFavoriteList(base(), 'Temp', 1000);
    const tempId = state.activeListId;
    state = addGameToFavoriteList(state, 'game-a', tempId, 1100);
    state = deleteFavoriteList(state, tempId, 1200);
    expect(state.lists.some((list) => list.id === tempId)).toBe(false);
    expect(state.lists[0].gameIds).toContain('game-a');
    expect(state.activeListId).toBe(DEFAULT_LIST_ID);
  });

  it('never deletes the default or the last collection', () => {
    const state = base();
    expect(deleteFavoriteList(state, DEFAULT_LIST_ID, 1000)).toBe(state);
    const two = createFavoriteList(state, 'Second', 1000);
    const removed = deleteFavoriteList(two, two.lists[1].id, 2000);
    expect(removed.lists).toHaveLength(1);
    expect(deleteFavoriteList(removed, DEFAULT_LIST_ID, 3000)).toBe(removed);
  });

  it('reorders collections and clamps invalid indexes', () => {
    let state = createFavoriteList(base(), 'Second', 1000);
    state = createFavoriteList(state, 'Third', 2000);
    state = reorderFavoriteLists(state, 0, 2);
    expect(state.lists.map((list) => list.name)).toEqual(['Second', 'Third', 'My Favorites']);
    expect(reorderFavoriteLists(state, 0, 9)).toBe(state);
    expect(reorderFavoriteLists(state, -1, 0)).toBe(state);
  });

  it('activates only existing collections', () => {
    const state = createFavoriteList(base(), 'Second', 1000);
    expect(getActiveList(setActiveFavoriteList(state, state.lists[1].id)).name).toBe('Second');
    expect(setActiveFavoriteList(state, 'missing')).toBe(state);
    expect(getActiveList({ ...state, activeListId: 'missing' }).id).toBe(state.lists[0].id);
  });
});

describe('game membership', () => {
  it('adds, removes and toggles games without duplicates', () => {
    let state = addGameToFavoriteList(base(), 'game-a', DEFAULT_LIST_ID, 1000);
    state = addGameToFavoriteList(state, 'game-a', DEFAULT_LIST_ID, 1100);
    expect(state.lists[0].gameIds).toEqual(['game-a']);
    state = toggleGameInFavoriteList(state, 'game-a', DEFAULT_LIST_ID, 1200);
    expect(state.lists[0].gameIds).toEqual([]);
    state = toggleGameInFavoriteList(state, 'game-a', DEFAULT_LIST_ID, 1300);
    expect(state.lists[0].gameIds).toEqual(['game-a']);
    state = removeGameFromAllLists(state, 'game-a', 1400);
    expect(state.lists[0].gameIds).toEqual([]);
  });

  it('moves a game between collections', () => {
    let state = createFavoriteList(base(), 'Second', 1000);
    const secondId = state.activeListId;
    state = addGameToFavoriteList(state, 'game-a', DEFAULT_LIST_ID, 1100);
    state = moveGameBetweenLists(state, 'game-a', DEFAULT_LIST_ID, secondId, 1200);
    expect(state.lists.find((list) => list.id === DEFAULT_LIST_ID)?.gameIds).toEqual([]);
    expect(state.lists.find((list) => list.id === secondId)?.gameIds).toEqual(['game-a']);
    expect(moveGameBetweenLists(state, 'game-a', secondId, secondId, 1300)).toBe(state);
  });

  it('finds every collection containing a game', () => {
    let state = createFavoriteList(base(), 'Second', 1000);
    const secondId = state.activeListId;
    state = addGameToFavoriteList(state, 'shared', DEFAULT_LIST_ID, 1100);
    state = addGameToFavoriteList(state, 'shared', secondId, 1200);
    expect(listsForGame(state, 'shared')).toHaveLength(2);
    expect(listsForGame(state, 'nope')).toEqual([]);
  });

  it('unions favorites across collections in collection order', () => {
    let state = createFavoriteList(base(), 'Second', 1000);
    const secondId = state.activeListId;
    state = addGameToFavoriteList(state, 'a', DEFAULT_LIST_ID, 1100);
    state = addGameToFavoriteList(state, 'b', secondId, 1200);
    state = addGameToFavoriteList(state, 'a', secondId, 1300);
    expect(favoriteIds(state)).toEqual(['a', 'b']);
  });

  it('reorders games inside a collection', () => {
    let state = addGameToFavoriteList(base(), 'a', DEFAULT_LIST_ID, 1000);
    state = addGameToFavoriteList(state, 'b', DEFAULT_LIST_ID, 1100);
    state = addGameToFavoriteList(state, 'c', DEFAULT_LIST_ID, 1200);
    state = reorderGamesInList(state, DEFAULT_LIST_ID, 2, 0, 1300);
    expect(state.lists[0].gameIds).toEqual(['c', 'a', 'b']);
    expect(reorderGamesInList(state, DEFAULT_LIST_ID, 0, 9)).toBe(state);
  });
});

describe('sanitizing stored state', () => {
  it('drops invalid lists, duplicate ids and invalid active ids', () => {
    const state = sanitizeFavoriteLists({
      version: 1,
      activeListId: 'missing',
      lists: [
        { id: 'a', name: 'A', gameIds: ['x', 'x'] },
        { id: 'a', name: 'Duplicate', gameIds: ['y'] },
        { id: '', name: 'No id', gameIds: [] },
        { id: 'b', name: '', gameIds: [1, 'z'] },
      ],
    });
    expect(state?.lists).toHaveLength(3);
    expect(state?.activeListId).toBe(DEFAULT_LIST_ID);
    expect(state?.lists[0].id).toBe(DEFAULT_LIST_ID);
    expect(state?.lists[1].gameIds).toEqual(['x']);
    expect(state?.lists[2].gameIds).toEqual(['z']);
  });

  it('rejects unusable payloads and adds the default collection when missing', () => {
    expect(sanitizeFavoriteLists(null)).toBeNull();
    expect(sanitizeFavoriteLists({ version: 2, lists: [] })).toBeNull();
    const state = sanitizeFavoriteLists({
      version: 1,
      activeListId: 'x',
      lists: [{ id: 'x', name: 'Only', gameIds: [] }],
    });
    expect(state?.lists[0].id).toBe(DEFAULT_LIST_ID);
    expect(state?.lists[1].id).toBe('x');
  });

  it('round-trips through save/load (regression for persistence)', () => {
    const storage = memoryStorage();
    const state = addGameToFavoriteList(base(), 'kept', DEFAULT_LIST_ID, 1000);
    expect(saveFavoriteLists(state, storage)).toBe(true);
    const loaded = loadFavoriteLists(storage, 2000);
    expect(loaded.lists[0].gameIds).toEqual(['kept']);
    expect(favoriteIds(loaded)).toEqual(['kept']);
  });
});
