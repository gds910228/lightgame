import { describe, expect, it } from 'vitest';
import type { TotalStats } from '../../types';
import { summarizeDuelRecords, type DuelRecordView } from '../duelRecords';
import type { WorkshopRecordView } from '../workshopRecords';
import {
  PROFILE_PINNED_LIMIT,
  computeProfileSummary,
  isPinned,
  loadPinnedGames,
  recentForProfile,
  togglePinnedGame,
} from '../playerProfile';
import type { StorageLike } from '../storage';

function memoryStorage(initial: Record<string, string> = {}): StorageLike {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

const TOTAL: TotalStats = {
  totalPlays: 12,
  distinctGamesPlayed: 4,
  totalPlayDurationMs: 3_600_000,
};

const duel = (over: Partial<DuelRecordView> & Pick<DuelRecordView, 'gameId' | 'title'>): DuelRecordView => ({
  sideAName: 'P1',
  sideBName: 'P2',
  sideAWins: 0,
  sideBWins: 0,
  matches: 0,
  metricLabel: null,
  metricValue: '—',
  accent: '#fff',
  ...over,
});

const workshop = (over: Partial<WorkshopRecordView> & Pick<WorkshopRecordView, 'gameId' | 'title' | 'prefix'>): WorkshopRecordView => ({
  bestScore: null,
  completedCount: 0,
  dailyDays: 0,
  hasRecord: false,
  ...over,
});

const DUELS: DuelRecordView[] = [
  duel({ gameId: 'duel-tank-arena', title: 'Duel Tank Arena', sideAWins: 7, sideBWins: 3, matches: 10 }),
  duel({ gameId: 'pong-duel-plus', title: 'Pong Duel Plus', sideAWins: 2, sideBWins: 4, matches: 6 }),
  duel({ gameId: 'card-duel-arena', title: 'Card Duel Arena' }),
];

const WORKSHOPS: WorkshopRecordView[] = [
  workshop({ gameId: 'cratecraft-workshop', title: 'Cratecraft Workshop', prefix: 'cfw', bestScore: 900, completedCount: 4, dailyDays: 2, hasRecord: true }),
  workshop({ gameId: 'leapforge-workshop', title: 'Leapforge Workshop', prefix: 'lfw', bestScore: 500, completedCount: 1, hasRecord: true }),
  workshop({ gameId: 'numa-grid-workshop', title: 'Numa Grid Workshop', prefix: 'ngw' }),
];

describe('profile summary', () => {
  it('aggregates progress, favorites, achievements and both zones', () => {
    const summary = computeProfileSummary({
      totalStats: TOTAL,
      favoritesCount: 3,
      unlockedCount: 5,
      totalAchievements: 12,
      duelRecords: DUELS,
      workshopRecords: WORKSHOPS,
    });
    expect(summary.totalPlays).toBe(12);
    expect(summary.distinctGamesPlayed).toBe(4);
    expect(summary.totalPlayDurationMs).toBe(3_600_000);
    expect(summary.favoritesCount).toBe(3);
    expect(summary.achievementUnlocked).toBe(5);
    expect(summary.achievementTotal).toBe(12);
    expect(summary.achievementPercent).toBe(42);
  });

  it('matches the existing Duel Records summary (regression)', () => {
    const summary = computeProfileSummary({
      totalStats: TOTAL,
      favoritesCount: 0,
      unlockedCount: 0,
      totalAchievements: 12,
      duelRecords: DUELS,
      workshopRecords: WORKSHOPS,
    });
    const source = summarizeDuelRecords(DUELS);
    expect(summary.duelMatches).toBe(source.matches);
    expect(summary.duelSideAWins).toBe(source.sideAWins);
    expect(summary.duelSideBWins).toBe(source.sideBWins);
    expect(summary.duelActiveGames).toBe(source.activeGames);
  });

  it('summarizes workshop records and finds the busiest duel game', () => {
    const summary = computeProfileSummary({
      totalStats: TOTAL,
      favoritesCount: 0,
      unlockedCount: 0,
      totalAchievements: 12,
      duelRecords: DUELS,
      workshopRecords: WORKSHOPS,
    });
    expect(summary.workshopActiveGames).toBe(2);
    expect(summary.workshopCompletedTotal).toBe(5);
    expect(summary.workshopTopBest).toBe(900);
    expect(summary.topDuelGame?.gameId).toBe('duel-tank-arena');
    expect(summary.topDuelGame?.matches).toBe(10);
  });

  it('handles a completely empty profile and clamps percentages', () => {
    const empty = computeProfileSummary({
      totalStats: { totalPlays: 0, distinctGamesPlayed: 0, totalPlayDurationMs: 0 },
      favoritesCount: 0,
      unlockedCount: 0,
      totalAchievements: 0,
      duelRecords: [],
      workshopRecords: [],
    });
    expect(empty.achievementPercent).toBe(0);
    expect(empty.duelMatches).toBe(0);
    expect(empty.topDuelGame).toBeNull();
    expect(empty.workshopTopBest).toBeNull();

    const clamped = computeProfileSummary({
      totalStats: TOTAL,
      favoritesCount: 0,
      unlockedCount: 99,
      totalAchievements: 12,
      duelRecords: [],
      workshopRecords: [],
    });
    expect(clamped.achievementPercent).toBe(100);
  });
});

describe('pinned games', () => {
  it('toggles pins on and off and reports membership', () => {
    const storage = memoryStorage();
    expect(loadPinnedGames(storage)).toEqual([]);
    let pinned = togglePinnedGame('neon-puzzle', storage);
    expect(pinned).toEqual(['neon-puzzle']);
    expect(isPinned('neon-puzzle', pinned)).toBe(true);
    pinned = togglePinnedGame('neon-puzzle', storage);
    expect(pinned).toEqual([]);
    expect(isPinned('neon-puzzle', pinned)).toBe(false);
  });

  it('caps pins and drops the oldest when full', () => {
    const storage = memoryStorage();
    for (let index = 0; index < PROFILE_PINNED_LIMIT + 2; index += 1) {
      togglePinnedGame(`game-${index}`, storage);
    }
    const pinned = loadPinnedGames(storage);
    expect(pinned).toHaveLength(PROFILE_PINNED_LIMIT);
    expect(pinned).not.toContain('game-0');
    expect(pinned).toContain(`game-${PROFILE_PINNED_LIMIT + 1}`);
  });

  it('sanitizes corrupt, duplicate and oversized stored values', () => {
    expect(loadPinnedGames(memoryStorage({ 'prof.pinned': '{broken' }))).toEqual([]);
    expect(loadPinnedGames(memoryStorage({ 'prof.pinned': JSON.stringify(['a', 'a', 42, 'b']) }))).toEqual(['a', 'b']);
    const many = Array.from({ length: 20 }, (_, index) => `g${index}`);
    expect(loadPinnedGames(memoryStorage({ 'prof.pinned': JSON.stringify(many) }))).toHaveLength(PROFILE_PINNED_LIMIT);
  });

  it('ignores blank ids without writing', () => {
    const storage = memoryStorage({ 'prof.pinned': JSON.stringify(['a']) });
    expect(togglePinnedGame('   ', storage)).toEqual(['a']);
  });
});

describe('recent profile entries', () => {
  it('sorts newest first, caps the list and leaves the input untouched', () => {
    const rows = [
      { gameId: 'a', lastPlayedAt: 100 },
      { gameId: 'b', lastPlayedAt: 300 },
      { gameId: 'c', lastPlayedAt: 200 },
    ];
    const recent = recentForProfile(rows, 2);
    expect(recent.map((row) => row.gameId)).toEqual(['b', 'c']);
    expect(rows.map((row) => row.gameId)).toEqual(['a', 'b', 'c']);
  });
});
