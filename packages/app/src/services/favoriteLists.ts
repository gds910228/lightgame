/**
 * Multi-collection favorites.
 *
 * The legacy single list lives in `lightgame-favorites` (string[]). On first
 * load it is migrated into `favs.lists` and the legacy key is removed only
 * after the new state has been written — no favorite is lost.
 */

import {
  getLocalStorage,
  isRecord,
  readJson,
  readString,
  removeKey,
  writeJson,
  type StorageLike,
} from './storage';

export const FAVORITE_LISTS_KEY = 'favs.lists';
export const LEGACY_FAVORITES_KEY = 'lightgame-favorites';
export const DEFAULT_LIST_ID = 'default';
export const DEFAULT_LIST_NAME = 'My Favorites';
export const FAVORITE_LIST_LIMIT = 20;
export const LIST_NAME_MAX = 40;

export interface FavoriteList {
  id: string;
  name: string;
  gameIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface FavoriteListsState {
  version: 1;
  activeListId: string;
  lists: FavoriteList[];
}

function uniqueIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string') continue;
    const id = entry.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    result.push(id);
  }
  return result;
}

function makeDefaultList(now: number, gameIds: string[] = []): FavoriteList {
  return {
    id: DEFAULT_LIST_ID,
    name: DEFAULT_LIST_NAME,
    gameIds: uniqueIds(gameIds),
    createdAt: now,
    updatedAt: now,
  };
}

export function defaultFavoriteListsState(now = 0): FavoriteListsState {
  return {
    version: 1,
    activeListId: DEFAULT_LIST_ID,
    lists: [makeDefaultList(now)],
  };
}

function sanitizeList(raw: unknown, fallbackIndex: number): FavoriteList | null {
  if (!isRecord(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id) return null;
  const name = typeof raw.name === 'string' && raw.name.trim()
    ? raw.name.trim().slice(0, LIST_NAME_MAX)
    : `Collection ${fallbackIndex + 1}`;
  return {
    id,
    name,
    gameIds: uniqueIds(raw.gameIds),
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : 0,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  };
}

/** Validate and repair a stored state; null means "not usable". */
export function sanitizeFavoriteLists(raw: unknown): FavoriteListsState | null {
  if (!isRecord(raw) || raw.version !== 1 || !Array.isArray(raw.lists)) return null;
  const seen = new Set<string>();
  const lists: FavoriteList[] = [];
  raw.lists.forEach((entry, index) => {
    const list = sanitizeList(entry, index);
    if (!list || seen.has(list.id)) return;
    if (lists.length >= FAVORITE_LIST_LIMIT) return;
    seen.add(list.id);
    lists.push(list);
  });

  if (lists.length === 0) return null;
  if (!lists.some((list) => list.id === DEFAULT_LIST_ID)) {
    lists.unshift(makeDefaultList(0));
  }
  const activeListId = typeof raw.activeListId === 'string' && lists.some((list) => list.id === raw.activeListId)
    ? raw.activeListId
    : lists[0].id;
  return { version: 1, activeListId, lists };
}

function readLegacy(storage: StorageLike | null): string[] {
  return uniqueIds(readJson<unknown>(storage, LEGACY_FAVORITES_KEY, []));
}

function stateGameIds(state: FavoriteListsState): string[] {
  return favoriteIds(state);
}

/**
 * Load collections, migrating the legacy single-list key when needed.
 * The legacy key is removed only after `favs.lists` is written successfully.
 */
export function loadFavoriteLists(
  storage: StorageLike | null = getLocalStorage(),
  now = Date.now(),
): FavoriteListsState {
  const parsed = sanitizeFavoriteLists(readJson<unknown>(storage, FAVORITE_LISTS_KEY, null));
  const legacy = readLegacy(storage);

  if (parsed) {
    // Repair an empty newly-created state from a still-present legacy list.
    if (legacy.length > 0 && stateGameIds(parsed).length === 0) {
      const defaultList = parsed.lists.find((list) => list.id === DEFAULT_LIST_ID) ?? parsed.lists[0];
      defaultList.gameIds = uniqueIds([...defaultList.gameIds, ...legacy]);
      defaultList.updatedAt = now;
      writeJson(storage, FAVORITE_LISTS_KEY, parsed);
    }
    if (legacy.length > 0) removeKey(storage, LEGACY_FAVORITES_KEY);
    return parsed;
  }

  const state = defaultFavoriteListsState(now);
  if (legacy.length > 0) {
    state.lists[0].gameIds = legacy;
    state.lists[0].updatedAt = now;
  }
  if (writeJson(storage, FAVORITE_LISTS_KEY, state) && legacy.length > 0) {
    removeKey(storage, LEGACY_FAVORITES_KEY);
  }
  return state;
}

export function saveFavoriteLists(
  state: FavoriteListsState,
  storage: StorageLike | null = getLocalStorage(),
): boolean {
  return writeJson(storage, FAVORITE_LISTS_KEY, state);
}

export function favoriteIds(state: FavoriteListsState): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const list of state.lists) {
    for (const id of list.gameIds) {
      if (seen.has(id)) continue;
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

export function getActiveList(state: FavoriteListsState): FavoriteList {
  return state.lists.find((list) => list.id === state.activeListId) ?? state.lists[0];
}

export function listsForGame(state: FavoriteListsState, gameId: string): FavoriteList[] {
  return state.lists.filter((list) => list.gameIds.includes(gameId));
}

function uniqueListName(name: string, lists: FavoriteList[], excludeId?: string): string {
  const base = name.trim().slice(0, LIST_NAME_MAX) || 'Untitled list';
  const taken = new Set(
    lists.filter((list) => list.id !== excludeId).map((list) => list.name.toLowerCase()),
  );
  if (!taken.has(base.toLowerCase())) return base;
  for (let suffix = 2; suffix < 100; suffix += 1) {
    const candidate = `${base} (${suffix})`.slice(0, LIST_NAME_MAX);
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
  return base;
}

function createListId(now: number, lists: FavoriteList[]): string {
  const base = `list-${now}`;
  if (!lists.some((list) => list.id === base)) return base;
  let suffix = 1;
  while (lists.some((list) => list.id === `${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export function createFavoriteList(
  state: FavoriteListsState,
  name: string,
  now = Date.now(),
): FavoriteListsState {
  if (state.lists.length >= FAVORITE_LIST_LIMIT) return state;
  const list: FavoriteList = {
    id: createListId(now, state.lists),
    name: uniqueListName(name, state.lists),
    gameIds: [],
    createdAt: now,
    updatedAt: now,
  };
  return { ...state, activeListId: list.id, lists: [...state.lists, list] };
}

export function renameFavoriteList(
  state: FavoriteListsState,
  listId: string,
  name: string,
  now = Date.now(),
): FavoriteListsState {
  if (!state.lists.some((list) => list.id === listId)) return state;
  return {
    ...state,
    lists: state.lists.map((list) =>
      list.id === listId
        ? { ...list, name: uniqueListName(name, state.lists, listId), updatedAt: now }
        : list,
    ),
  };
}

/**
 * Delete a non-default collection. Its games move to the default list, so a
 * delete never silently drops favorites. The default list is permanent.
 */
export function deleteFavoriteList(
  state: FavoriteListsState,
  listId: string,
  now = Date.now(),
): FavoriteListsState {
  if (listId === DEFAULT_LIST_ID || state.lists.length <= 1) return state;
  const target = state.lists.find((list) => list.id === listId);
  if (!target) return state;
  const defaultList = state.lists.find((list) => list.id === DEFAULT_LIST_ID);
  const lists = state.lists
    .filter((list) => list.id !== listId)
    .map((list) =>
      list.id === DEFAULT_LIST_ID && defaultList
        ? { ...list, gameIds: uniqueIds([...list.gameIds, ...target.gameIds]), updatedAt: now }
        : list,
    );
  const activeListId = state.activeListId === listId ? DEFAULT_LIST_ID : state.activeListId;
  return { ...state, activeListId, lists };
}

export function reorderFavoriteLists(
  state: FavoriteListsState,
  from: number,
  to: number,
): FavoriteListsState {
  if (from === to) return state;
  if (from < 0 || from >= state.lists.length || to < 0 || to >= state.lists.length) return state;
  const lists = [...state.lists];
  const [moved] = lists.splice(from, 1);
  lists.splice(to, 0, moved);
  return { ...state, lists };
}

export function setActiveFavoriteList(state: FavoriteListsState, listId: string): FavoriteListsState {
  return state.lists.some((list) => list.id === listId) ? { ...state, activeListId: listId } : state;
}

export function addGameToFavoriteList(
  state: FavoriteListsState,
  gameId: string,
  listId: string,
  now = Date.now(),
): FavoriteListsState {
  const id = gameId.trim();
  if (!id) return state;
  const targetId = state.lists.some((list) => list.id === listId) ? listId : DEFAULT_LIST_ID;
  return {
    ...state,
    lists: state.lists.map((list) =>
      list.id === targetId
        ? list.gameIds.includes(id)
          ? list
          : { ...list, gameIds: [...list.gameIds, id], updatedAt: now }
        : list,
    ),
  };
}

export function removeGameFromFavoriteList(
  state: FavoriteListsState,
  gameId: string,
  listId: string,
  now = Date.now(),
): FavoriteListsState {
  return {
    ...state,
    lists: state.lists.map((list) =>
      list.id === listId && list.gameIds.includes(gameId)
        ? { ...list, gameIds: list.gameIds.filter((id) => id !== gameId), updatedAt: now }
        : list,
    ),
  };
}

export function removeGameFromAllLists(
  state: FavoriteListsState,
  gameId: string,
  now = Date.now(),
): FavoriteListsState {
  if (!state.lists.some((list) => list.gameIds.includes(gameId))) return state;
  return {
    ...state,
    lists: state.lists.map((list) =>
      list.gameIds.includes(gameId)
        ? { ...list, gameIds: list.gameIds.filter((id) => id !== gameId), updatedAt: now }
        : list,
    ),
  };
}

export function moveGameBetweenLists(
  state: FavoriteListsState,
  gameId: string,
  fromListId: string,
  toListId: string,
  now = Date.now(),
): FavoriteListsState {
  if (fromListId === toListId) return state;
  const without = removeGameFromFavoriteList(state, gameId, fromListId, now);
  return addGameToFavoriteList(without, gameId, toListId, now);
}

export function toggleGameInFavoriteList(
  state: FavoriteListsState,
  gameId: string,
  listId: string,
  now = Date.now(),
): FavoriteListsState {
  const list = state.lists.find((entry) => entry.id === listId);
  if (!list) return state;
  return list.gameIds.includes(gameId)
    ? removeGameFromFavoriteList(state, gameId, listId, now)
    : addGameToFavoriteList(state, gameId, listId, now);
}

export function reorderGamesInList(
  state: FavoriteListsState,
  listId: string,
  from: number,
  to: number,
  now = Date.now(),
): FavoriteListsState {
  const list = state.lists.find((entry) => entry.id === listId);
  if (!list || from === to) return state;
  if (from < 0 || from >= list.gameIds.length || to < 0 || to >= list.gameIds.length) return state;
  const gameIds = [...list.gameIds];
  const [moved] = gameIds.splice(from, 1);
  gameIds.splice(to, 0, moved);
  return {
    ...state,
    lists: state.lists.map((entry) =>
      entry.id === listId ? { ...entry, gameIds, updatedAt: now } : entry,
    ),
  };
}

/** Raw legacy key is still readable for diagnostics/imports (not auto-deleted). */
export function readLegacyFavorites(storage: StorageLike | null = getLocalStorage()): string[] {
  return uniqueIds(readJson<unknown>(storage, LEGACY_FAVORITES_KEY, []));
}

/** Legacy key presence is useful for the settings backup allowlist. */
export function hasLegacyFavorites(storage: StorageLike | null = getLocalStorage()): boolean {
  return readString(storage, LEGACY_FAVORITES_KEY, '') !== '';
}
