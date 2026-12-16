/**
 * Player Hub aggregation and pinned-game storage.
 *
 * The summary consumes the exact same services/contexts as each zone page
 * (progress totals, favorites union, achievement counters, duel records,
 * workshop records) so numbers never drift from the source pages.
 */

import type { TotalStats } from '../types';
import type { DuelRecordView } from './duelRecords';
import { summarizeDuelRecords } from './duelRecords';
import type { WorkshopRecordView } from './workshopRecords';
import { summarizeWorkshopRecords } from './workshopRecords';
import {
  getLocalStorage,
  readJson,
  writeJson,
  type StorageLike,
} from './storage';

export const PROFILE_PINNED_KEY = 'prof.pinned';
export const PROFILE_PINNED_LIMIT = 6;

export interface ProfileSummaryInput {
  totalStats: TotalStats;
  favoritesCount: number;
  unlockedCount: number;
  totalAchievements: number;
  duelRecords: DuelRecordView[];
  workshopRecords: WorkshopRecordView[];
}

export interface ProfileSummary {
  totalPlays: number;
  distinctGamesPlayed: number;
  totalPlayDurationMs: number;
  favoritesCount: number;
  achievementUnlocked: number;
  achievementTotal: number;
  achievementPercent: number;
  duelMatches: number;
  duelSideAWins: number;
  duelSideBWins: number;
  duelActiveGames: number;
  workshopActiveGames: number;
  workshopCompletedTotal: number;
  workshopTopBest: number | null;
  topDuelGame: DuelRecordView | null;
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeProfileSummary(input: ProfileSummaryInput): ProfileSummary {
  const duel = summarizeDuelRecords(input.duelRecords);
  const workshop = summarizeWorkshopRecords(input.workshopRecords);
  const percent = input.totalAchievements > 0
    ? clampPercent((input.unlockedCount / input.totalAchievements) * 100)
    : 0;

  const topDuelGame = input.duelRecords.reduce<DuelRecordView | null>((best, record) => {
    if (record.matches <= 0) return best;
    if (!best || record.matches > best.matches) return record;
    return best;
  }, null);

  return {
    totalPlays: input.totalStats.totalPlays,
    distinctGamesPlayed: input.totalStats.distinctGamesPlayed,
    totalPlayDurationMs: input.totalStats.totalPlayDurationMs,
    favoritesCount: input.favoritesCount,
    achievementUnlocked: input.unlockedCount,
    achievementTotal: input.totalAchievements,
    achievementPercent: percent,
    duelMatches: duel.matches,
    duelSideAWins: duel.sideAWins,
    duelSideBWins: duel.sideBWins,
    duelActiveGames: duel.activeGames,
    workshopActiveGames: workshop.activeGames,
    workshopCompletedTotal: workshop.totalCompleted,
    workshopTopBest: workshop.topBest,
    topDuelGame,
  };
}

function sanitizePinned(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string') continue;
    const id = entry.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    result.push(id);
    if (result.length >= PROFILE_PINNED_LIMIT) break;
  }
  return result;
}

export function loadPinnedGames(storage: StorageLike | null = getLocalStorage()): string[] {
  return sanitizePinned(readJson<unknown>(storage, PROFILE_PINNED_KEY, []));
}

/**
 * Toggle a pinned game. When the list is full, the oldest pin is dropped so
 * the new one is always visible (documented in the design note).
 */
export function togglePinnedGame(
  gameId: string,
  storage: StorageLike | null = getLocalStorage(),
): string[] {
  const id = gameId.trim();
  if (!id) return loadPinnedGames(storage);
  const current = loadPinnedGames(storage);
  const next = current.includes(id)
    ? current.filter((entry) => entry !== id)
    : [...current, id].slice(-PROFILE_PINNED_LIMIT);
  writeJson(storage, PROFILE_PINNED_KEY, next);
  return next;
}

export function isPinned(gameId: string, pinned: string[]): boolean {
  return pinned.includes(gameId);
}

/** Recent progress rows sorted newest first, capped for the hub. */
export function recentForProfile<T extends { lastPlayedAt: number }>(entries: T[], limit = 6): T[] {
  return [...entries].sort((a, b) => b.lastPlayedAt - a.lastPlayedAt).slice(0, limit);
}
