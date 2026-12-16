/**
 * Game comparison: URL-driven 2–3 game selection, recent comparison sets,
 * and a pure builder that joins catalog metadata with every local zone record.
 */

import type { Game, GameProgress, ProgressState } from '../types';
import {
  getLocalStorage,
  isRecord,
  readJson,
  writeJson,
  type StorageLike,
} from './storage';
import { playerModesForGame, splitGameCategories, type PlayerMode } from './gameTaxonomy';
import { listsForGame, type FavoriteListsState } from './favoriteLists';
import { getGameRatingSummary, type RatingSummary, type ReviewsState } from './reviewStorage';
import type { DuelRecordView } from './duelRecords';
import type { WorkshopRecordView } from './workshopRecords';

export const COMPARE_SELECTION_KEY = 'cmp.pick';
export const COMPARE_RECENT_KEY = 'cmp.recent';
export const COMPARE_MIN = 2;
export const COMPARE_MAX = 3;
export const COMPARE_RECENT_LIMIT = 6;

export interface CompareSelectionState {
  version: 1;
  gameIds: string[];
}

export interface RecentComparison {
  id: string;
  gameIds: string[];
  createdAt: number;
}

export interface RecentComparisonsState {
  version: 1;
  sets: RecentComparison[];
}

export interface CompareColumn {
  game: Game;
  categories: string[];
  tags: string[];
  playerModes: PlayerMode[];
  rating: RatingSummary;
  yourRating: number | null;
  favorite: boolean;
  favoriteLists: string[];
  progress: GameProgress | null;
  duel: DuelRecordView | null;
  workshop: WorkshopRecordView | null;
}

export interface CompareInput {
  progress: ProgressState;
  favorites: FavoriteListsState;
  reviews: ReviewsState;
  duelRecords: DuelRecordView[];
  workshopRecords: WorkshopRecordView[];
}

export interface CompareHighlights {
  bestRatingIds: string[];
  mostPlayedIds: string[];
  sharedCategories: string[];
  sharedTags: string[];
}

function sanitizeIds(value: unknown, limit = COMPARE_MAX): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string') continue;
    const id = entry.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
    if (ids.length >= limit) break;
  }
  return ids;
}

/** Parse `?games=a,b,c` (also accepts `?ids=` for convenience). */
export function parseCompareIds(search: string): string[] {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const raw = params.get('games') ?? params.get('ids') ?? '';
  return sanitizeIds(raw.split(','), COMPARE_MAX).filter(Boolean);
}

export function serializeCompareIds(ids: string[]): string {
  return sanitizeIds(ids).join(',');
}

export function buildCompareHref(ids: string[]): string {
  const value = serializeCompareIds(ids);
  return value ? `/compare?games=${value}` : '/compare';
}

export function isComparisonReady(ids: string[]): boolean {
  return ids.length >= COMPARE_MIN && ids.length <= COMPARE_MAX;
}

/** Add/remove one game; adding beyond the cap is a no-op. */
export function toggleCompareSelection(ids: string[], gameId: string): string[] {
  const id = gameId.trim();
  if (!id) return ids;
  if (ids.includes(id)) return ids.filter((entry) => entry !== id);
  if (ids.length >= COMPARE_MAX) return ids;
  return [...ids, id];
}

export function loadCompareSelection(
  storage: StorageLike | null = getLocalStorage(),
): string[] {
  const raw = readJson<unknown>(storage, COMPARE_SELECTION_KEY, null);
  if (!isRecord(raw) || raw.version !== 1) return [];
  return sanitizeIds(raw.gameIds);
}

export function saveCompareSelection(
  ids: string[],
  storage: StorageLike | null = getLocalStorage(),
): string[] {
  const safe = sanitizeIds(ids);
  writeJson(storage, COMPARE_SELECTION_KEY, { version: 1, gameIds: safe } satisfies CompareSelectionState);
  return safe;
}

function sanitizeRecent(value: unknown): RecentComparison[] {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.sets)) return [];
  const seen = new Set<string>();
  const result: RecentComparison[] = [];
  for (const entry of value.sets) {
    if (!isRecord(entry)) continue;
    const id = typeof entry.id === 'string' ? entry.id.trim() : '';
    const gameIds = sanitizeIds(entry.gameIds);
    if (!id || !isComparisonReady(gameIds) || seen.has(id)) continue;
    seen.add(id);
    result.push({
      id,
      gameIds,
      createdAt: typeof entry.createdAt === 'number' ? entry.createdAt : 0,
    });
    if (result.length >= COMPARE_RECENT_LIMIT) break;
  }
  return result;
}

export function loadRecentComparisons(
  storage: StorageLike | null = getLocalStorage(),
): RecentComparison[] {
  return sanitizeRecent(readJson<unknown>(storage, COMPARE_RECENT_KEY, null));
}

export function saveRecentComparison(
  ids: string[],
  storage: StorageLike | null = getLocalStorage(),
  now = Date.now(),
): RecentComparison[] {
  const safe = sanitizeIds(ids);
  if (!isComparisonReady(safe)) return loadRecentComparisons(storage);
  const current = loadRecentComparisons(storage);
  const signature = safe.join(',');
  const withoutDuplicate = current.filter((entry) => entry.gameIds.join(',') !== signature);
  const idBase = `comparison-${now}`;
  let id = idBase;
  let suffix = 1;
  while (withoutDuplicate.some((entry) => entry.id === id)) {
    id = `${idBase}-${suffix}`;
    suffix += 1;
  }
  const next = [{ id, gameIds: safe, createdAt: now }, ...withoutDuplicate].slice(0, COMPARE_RECENT_LIMIT);
  writeJson(storage, COMPARE_RECENT_KEY, { version: 1, sets: next } satisfies RecentComparisonsState);
  return next;
}

export function clearRecentComparisons(storage: StorageLike | null = getLocalStorage()): void {
  writeJson(storage, COMPARE_RECENT_KEY, { version: 1, sets: [] } satisfies RecentComparisonsState);
}

function latestUserRating(reviews: ReviewsState, gameId: string): number | null {
  let latest: { rating: number; createdAt: number } | null = null;
  for (const review of reviews.reviews) {
    if (review.gameId !== gameId) continue;
    if (!latest || review.createdAt > latest.createdAt) latest = review;
  }
  return latest?.rating ?? null;
}

/** Join catalog metadata with progress, favorites, ratings and zone records. */
export function buildComparison(games: Game[], input: CompareInput): CompareColumn[] {
  return games.map((game) => {
    const favoriteLists = listsForGame(input.favorites, game.id).map((list) => list.name);
    return {
      game,
      categories: splitGameCategories(game.category),
      tags: [...game.tags],
      playerModes: playerModesForGame(game),
      rating: getGameRatingSummary(input.reviews, game.id),
      yourRating: latestUserRating(input.reviews, game.id),
      favorite: favoriteLists.length > 0,
      favoriteLists,
      progress: input.progress.games[game.id] ?? null,
      duel: input.duelRecords.find((record) => record.gameId === game.id) ?? null,
      workshop: input.workshopRecords.find((record) => record.gameId === game.id) ?? null,
    };
  });
}

/** Small deterministic highlights for the compare table badges. */
export function getCompareHighlights(columns: CompareColumn[]): CompareHighlights {
  const ratings = columns
    .filter((column) => column.rating.average !== null)
    .map((column) => ({ id: column.game.id, value: column.rating.average as number }));
  const bestRating = ratings.length ? Math.max(...ratings.map((entry) => entry.value)) : null;
  const plays = columns.map((column) => ({ id: column.game.id, value: column.progress?.playCount ?? 0 }));
  const mostPlays = plays.length ? Math.max(...plays.map((entry) => entry.value)) : 0;

  const categoryCounts = new Map<string, number>();
  const tagCounts = new Map<string, number>();
  for (const column of columns) {
    for (const category of column.categories) categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    for (const tag of column.tags) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }

  return {
    bestRatingIds: bestRating === null ? [] : ratings.filter((entry) => entry.value === bestRating).map((entry) => entry.id),
    mostPlayedIds: mostPlays > 0 ? plays.filter((entry) => entry.value === mostPlays).map((entry) => entry.id) : [],
    sharedCategories: [...categoryCounts.entries()]
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([label]) => label),
    sharedTags: [...tagCounts.entries()]
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([label]) => label),
  };
}
