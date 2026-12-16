import { describe, expect, it } from 'vitest';
import type { Game, GameProgress, ProgressState } from '../../types';
import type { ReviewsState } from '../reviewStorage';
import {
  DISMISSED_KEY,
  clearDismissed,
  dismissRecommendation,
  loadDismissed,
  recommendGames,
} from '../recommendationEngine';
import type { StorageLike } from '../storage';

const NOW = 1_800_000_000_000;

const game = (over: Partial<Game> & Pick<Game, 'id' | 'title'>): Game => ({
  category: 'Puzzle',
  image: `/images/thumbnails/${over.id}.svg`,
  description: '',
  controls: 'Mouse',
  path: `/games/${over.id}/index.html`,
  tags: [],
  ...over,
});

const GAMES: Game[] = [
  game({ id: 'puzzle-a', title: 'Puzzle Alpha', category: 'Puzzle', tags: ['brain', 'logic'] }),
  game({ id: 'puzzle-b', title: 'Puzzle Beta', category: 'Puzzle', tags: ['logic', 'neon'] }),
  game({ id: 'action-a', title: 'Action Alpha', category: 'Action', tags: ['shooter'] }),
  game({ id: 'action-b', title: 'Action Beta', category: 'Action', tags: ['shooter', 'arcade'] }),
  game({ id: 'relax-a', title: 'Relax Alpha', category: 'Relaxing', tags: ['calm'] }),
  game({ id: 'duel-a', title: 'Duel Alpha', category: 'Duel', tags: ['1v1'] }),
];

const entry = (gameId: string, over: Partial<GameProgress> = {}): GameProgress => ({
  gameId,
  playCount: 1,
  totalPlayDurationMs: 60_000,
  highScore: null,
  lastScore: null,
  firstPlayedAt: NOW - 90 * 86400000,
  lastPlayedAt: NOW - 86400000,
  customProgress: null,
  ...over,
});

const progress = (games: GameProgress[]): ProgressState => ({
  version: 1,
  games: Object.fromEntries(games.map((item) => [item.gameId, item])),
});

const reviews = (entries: Array<{ gameId: string; rating: 1 | 2 | 3 | 4 | 5; text?: string; createdAt?: number }>): ReviewsState => ({
  version: 1,
  reviews: entries.map((item, index) => ({
    id: `r-${index}`,
    gameId: item.gameId,
    rating: item.rating,
    text: item.text ?? '',
    createdAt: item.createdAt ?? NOW - index * 1000,
    updatedAt: item.createdAt ?? NOW - index * 1000,
  })),
});

const INPUT = {
  games: GAMES,
  progress: progress([
    entry('puzzle-a', { playCount: 6, lastPlayedAt: NOW - 86400000, highScore: 100 }),
    entry('action-a', { playCount: 1, lastPlayedAt: NOW - 30 * 86400000 }),
  ]),
  favoriteIds: ['action-b'],
  reviews: reviews([
    { gameId: 'puzzle-b', rating: 5, createdAt: NOW - 1000 },
    { gameId: 'action-b', rating: 5, createdAt: NOW - 2000 },
    { gameId: 'relax-a', rating: 2, createdAt: NOW - 3000 },
  ]),
  now: NOW,
};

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

describe('personalized recommendations', () => {
  it('puts affinity + high-rated + new games near the top', () => {
    const result = recommendGames(INPUT);
    const topTwo = result.recommendations.slice(0, 2).map((item) => item.game.id);
    expect(topTwo).toEqual(expect.arrayContaining(['puzzle-b', 'action-b']));
    expect(result.coldStart).toBe(false);
  });

  it('never recommends a game the visitor rated 1–2 stars', () => {
    const result = recommendGames(INPUT);
    expect(result.recommendations.map((item) => item.game.id)).not.toContain('relax-a');
  });

  it('labels played games as replay and unplayed games as discover', () => {
    const result = recommendGames(INPUT);
    const replay = result.recommendations.find((item) => item.game.id === 'puzzle-a');
    const discover = result.recommendations.find((item) => item.game.id === 'puzzle-b');
    expect(replay?.kind).toBe('replay');
    expect(discover?.kind).toBe('discover');
  });

  it('gives every recommendation at least one human-readable reason', () => {
    const result = recommendGames(INPUT);
    expect(result.recommendations.length).toBeGreaterThan(0);
    for (const item of result.recommendations) {
      expect(item.reasons.length).toBeGreaterThan(0);
      expect(item.reasons.length).toBeLessThanOrEqual(3);
      expect(item.breakdown.length).toBeGreaterThan(0);
    }
  });

  it('exposes top category/tag signals for the explainability UI', () => {
    const result = recommendGames(INPUT);
    expect(result.signals.categories.length).toBeGreaterThan(0);
    expect(result.signals.categories.map((signal) => signal.label)).toContain('Puzzle');
    expect(result.signals.tags.length).toBeGreaterThan(0);
  });

  it('honors the result limit and de-duplicates games', () => {
    const result = recommendGames({ ...INPUT, limit: 3 });
    expect(result.recommendations).toHaveLength(3);
    expect(new Set(result.recommendations.map((item) => item.game.id)).size).toBe(3);
  });

  it('excludes dismissed games', () => {
    const result = recommendGames({ ...INPUT, dismissedIds: ['puzzle-b', 'action-b'] });
    const ids = result.recommendations.map((item) => item.game.id);
    expect(ids).not.toContain('puzzle-b');
    expect(ids).not.toContain('action-b');
  });

  it('is deterministic and does not mutate its inputs', () => {
    const before = JSON.stringify(INPUT);
    const first = recommendGames(INPUT);
    const second = recommendGames(INPUT);
    expect(first).toEqual(second);
    expect(JSON.stringify(INPUT)).toBe(before);
  });
});

describe('cold start', () => {
  const emptyInput = {
    games: GAMES,
    progress: progress([]),
    favoriteIds: [],
    reviews: reviews([]),
    now: NOW,
  };

  it('returns popular picks with reasons when there is no history', () => {
    const result = recommendGames({ ...emptyInput, limit: 4 });
    expect(result.coldStart).toBe(true);
    expect(result.recommendations).toHaveLength(4);
    expect(result.signals.categories).toEqual([]);
    for (const item of result.recommendations) {
      expect(item.reasons.length).toBeGreaterThan(0);
      expect(item.kind).toBe('discover');
    }
  });

  it('still honors dismissed ids in cold start', () => {
    const result = recommendGames({ ...emptyInput, dismissedIds: ['puzzle-a'] });
    expect(result.recommendations.map((item) => item.game.id)).not.toContain('puzzle-a');
  });

  it('handles an empty catalog', () => {
    const result = recommendGames({ ...emptyInput, games: [] });
    expect(result.recommendations).toEqual([]);
    expect(result.coldStart).toBe(true);
  });
});

describe('dismissed recommendations storage', () => {
  it('stores newest first, de-duplicates and clears', () => {
    const storage = memoryStorage();
    expect(loadDismissed(storage)).toEqual([]);
    dismissRecommendation('b', storage);
    let dismissed = dismissRecommendation('a', storage);
    expect(dismissed).toEqual(['a', 'b']);
    dismissed = dismissRecommendation('a', storage);
    expect(dismissed).toEqual(['a', 'b']);
    clearDismissed(storage);
    expect(loadDismissed(storage)).toEqual([]);
  });

  it('ignores corrupt payloads and invalid ids', () => {
    expect(loadDismissed(memoryStorage({ [DISMISSED_KEY]: '{broken' }))).toEqual([]);
    expect(loadDismissed(memoryStorage({ [DISMISSED_KEY]: JSON.stringify(['a', 'a', 42]) }))).toEqual(['a']);
    const storage = memoryStorage();
    expect(dismissRecommendation('   ', storage)).toEqual([]);
  });
});
