/**
 * Facet browsing: combine category, tag and player-mode filters, keep the
 * state in the URL so any view can be shared, and derive facet counts from the
 * real catalog.
 */

import type { Game } from '../types';
import { searchGameCatalog } from './searchService';
import {
  PLAYER_MODE_LABELS,
  playerModesForGame,
  splitGameCategories,
  type PlayerMode,
} from './gameTaxonomy';
import {
  getLocalStorage,
  readJson,
  writeJson,
  type StorageLike,
} from './storage';

export const BROWSE_SAVED_KEY = 'brws.saved';
export const BROWSE_SAVED_LIMIT = 12;

export type BrowseSort = 'relevance' | 'title' | 'category' | 'rating';

export interface BrowseState {
  query: string;
  categories: string[];
  tags: string[];
  players: PlayerMode[];
  sort: BrowseSort;
}

export interface BrowseFacet {
  value: string;
  label: string;
  count: number;
}

export interface BrowseFacets {
  categories: BrowseFacet[];
  tags: BrowseFacet[];
  players: BrowseFacet[];
}

export interface RatingLookup {
  average: number | null;
  count: number;
}

export interface SavedBrowseFilter {
  id: string;
  name: string;
  query: string;
  createdAt: number;
}

const PLAYER_MODES: PlayerMode[] = ['single', 'two-player', 'multiplayer'];
const SORTS: BrowseSort[] = ['relevance', 'title', 'category', 'rating'];
const MAX_QUERY_LENGTH = 80;

export const EMPTY_BROWSE_STATE: BrowseState = {
  query: '',
  categories: [],
  tags: [],
  players: [],
  sort: 'relevance',
};

function parseCsv(value: string | null): string[] {
  if (!value) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of value.split(',')) {
    const trimmed = part.trim();
    if (!trimmed || seen.has(trimmed.toLowerCase())) continue;
    seen.add(trimmed.toLowerCase());
    result.push(trimmed);
  }
  return result;
}

export function isPlayerMode(value: string): value is PlayerMode {
  return (PLAYER_MODES as string[]).includes(value);
}

export function isBrowseSort(value: string): value is BrowseSort {
  return (SORTS as string[]).includes(value);
}

/** Parse /browse URL parameters; unknown values fall back safely. */
export function parseBrowseState(search: string): BrowseState {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const query = (params.get('q') ?? '').trim().slice(0, MAX_QUERY_LENGTH);
  const players = parseCsv(params.get('players')).filter(isPlayerMode);
  const sortRaw = params.get('sort') ?? 'relevance';

  return {
    query,
    categories: parseCsv(params.get('category')),
    tags: parseCsv(params.get('tag')),
    players,
    sort: isBrowseSort(sortRaw) ? sortRaw : 'relevance',
  };
}

/** Serialize state into a deterministic, shareable query string (no "?"). */
export function serializeBrowseState(state: BrowseState): string {
  const params = new URLSearchParams();
  if (state.query.trim()) params.set('q', state.query.trim().slice(0, MAX_QUERY_LENGTH));
  if (state.categories.length) params.set('category', state.categories.join(','));
  if (state.tags.length) params.set('tag', state.tags.join(','));
  if (state.players.length) params.set('players', state.players.join(','));
  if (state.sort !== 'relevance') params.set('sort', state.sort);
  return params.toString();
}

export function buildBrowseHref(state: BrowseState): string {
  const query = serializeBrowseState(state);
  return query ? `/browse?${query}` : '/browse';
}

/** Add or remove one value from a multi-select array (case-insensitive). */
export function toggleBrowseValue<T extends string>(values: T[], value: T): T[] {
  const key = value.toLowerCase();
  const exists = values.some((entry) => entry.toLowerCase() === key);
  return exists ? values.filter((entry) => entry.toLowerCase() !== key) : [...values, value];
}

export function getActiveFilterCount(state: BrowseState): number {
  return state.categories.length + state.tags.length + state.players.length + (state.query ? 1 : 0);
}

/**
 * Apply all dimensions. Within a dimension selections are OR-ed; across
 * dimensions they are AND-ed. Player modes are AND-ed because choosing
 * "Single + Two Player" should surface games that support both.
 */
export function applyBrowseFilters(
  games: Game[],
  state: BrowseState,
  ratings?: Map<string, RatingLookup>,
): Game[] {
  const scoreById = new Map<string, number>();
  let pool = games;
  if (state.query.trim()) {
    const hits = searchGameCatalog(games, state.query);
    pool = hits.map((hit) => hit.game);
    for (const hit of hits) scoreById.set(hit.game.id, hit.score);
  }

  const categoryKeys = state.categories.map((value) => value.toLowerCase());
  const tagKeys = state.tags.map((value) => value.toLowerCase());
  const playerSet = new Set(state.players);

  const filtered = pool.filter((game) => {
    const categories = splitGameCategories(game.category).map((value) => value.toLowerCase());
    const tags = game.tags.map((value) => value.toLowerCase());

    if (categoryKeys.length && !categoryKeys.some((value) => categories.includes(value))) return false;
    if (tagKeys.length && !tagKeys.some((value) => tags.includes(value))) return false;
    if (playerSet.size) {
      const modes = playerModesForGame(game);
      for (const mode of playerSet) {
        if (!modes.includes(mode)) return false;
      }
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (state.sort === 'title') return a.title.localeCompare(b.title);
    if (state.sort === 'category') {
      const categoryA = splitGameCategories(a.category)[0] ?? '';
      const categoryB = splitGameCategories(b.category)[0] ?? '';
      const byCategory = categoryA.localeCompare(categoryB);
      return byCategory !== 0 ? byCategory : a.title.localeCompare(b.title);
    }
    if (state.sort === 'rating') {
      const ratingA = ratings?.get(a.id) ?? { average: null, count: 0 };
      const ratingB = ratings?.get(b.id) ?? { average: null, count: 0 };
      const byRating = (ratingB.average ?? -1) - (ratingA.average ?? -1);
      if (byRating !== 0) return byRating;
      if (ratingB.count !== ratingA.count) return ratingB.count - ratingA.count;
      return a.title.localeCompare(b.title);
    }
    const scoreA = scoreById.get(a.id) ?? 0;
    const scoreB = scoreById.get(b.id) ?? 0;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return a.title.localeCompare(b.title);
  });
}

function facetSort(a: BrowseFacet, b: BrowseFacet): number {
  if (b.count !== a.count) return b.count - a.count;
  return a.label.localeCompare(b.label);
}

/** Counts are computed against the full catalog so facets stay stable. */
export function buildBrowseFacets(games: Game[]): BrowseFacets {
  const categoryCounts = new Map<string, number>();
  const tagCounts = new Map<string, number>();
  const playerCounts = new Map<PlayerMode, number>();

  for (const game of games) {
    for (const category of splitGameCategories(game.category)) {
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    }
    for (const tag of game.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
    for (const mode of playerModesForGame(game)) {
      playerCounts.set(mode, (playerCounts.get(mode) ?? 0) + 1);
    }
  }

  return {
    categories: [...categoryCounts.entries()]
      .map(([value, count]) => ({ value, label: value, count }))
      .sort(facetSort),
    tags: [...tagCounts.entries()]
      .map(([value, count]) => ({ value, label: value, count }))
      .sort(facetSort),
    players: PLAYER_MODES.map((mode) => ({
      value: mode,
      label: PLAYER_MODE_LABELS[mode],
      count: playerCounts.get(mode) ?? 0,
    })).sort(facetSort),
  };
}

function sanitizeSaved(value: unknown): SavedBrowseFilter[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: SavedBrowseFilter[] = [];
  for (const entry of value) {
    if (typeof entry !== 'object' || entry === null) continue;
    const record = entry as Record<string, unknown>;
    if (
      typeof record.id !== 'string' ||
      typeof record.name !== 'string' ||
      typeof record.query !== 'string' ||
      typeof record.createdAt !== 'number'
    ) {
      continue;
    }
    const id = record.id.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    result.push({
      id,
      name: record.name.trim().slice(0, 40) || 'Saved filter',
      query: record.query.slice(0, 500),
      createdAt: record.createdAt,
    });
    if (result.length >= BROWSE_SAVED_LIMIT) break;
  }
  return result;
}

export function loadSavedFilters(storage: StorageLike | null = getLocalStorage()): SavedBrowseFilter[] {
  return sanitizeSaved(readJson<unknown>(storage, BROWSE_SAVED_KEY, []));
}

export function saveBrowseFilter(
  name: string,
  query: string,
  storage: StorageLike | null = getLocalStorage(),
  now = Date.now(),
): SavedBrowseFilter[] {
  const current = loadSavedFilters(storage);
  const trimmedName = name.trim().slice(0, 40) || 'Saved filter';
  const safeQuery = query.replace(/^\?/, '').slice(0, 500);
  const idBase = `filter-${now}`;
  let id = idBase;
  let suffix = 1;
  while (current.some((entry) => entry.id === id)) {
    id = `${idBase}-${suffix}`;
    suffix += 1;
  }
  const next = [
    { id, name: trimmedName, query: safeQuery, createdAt: now },
    ...current,
  ].slice(0, BROWSE_SAVED_LIMIT);
  writeJson(storage, BROWSE_SAVED_KEY, next);
  return next;
}

export function deleteSavedFilter(
  id: string,
  storage: StorageLike | null = getLocalStorage(),
): SavedBrowseFilter[] {
  const next = loadSavedFilters(storage).filter((entry) => entry.id !== id);
  writeJson(storage, BROWSE_SAVED_KEY, next);
  return next;
}

/** Parse a saved filter's stored query string back into state. */
export function stateFromSavedQuery(query: string): BrowseState {
  return parseBrowseState(query);
}
