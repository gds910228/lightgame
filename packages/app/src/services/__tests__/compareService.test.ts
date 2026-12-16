import { describe, expect, it } from 'vitest';
import type { Game, ProgressState } from '../../types';
import type { FavoriteListsState } from '../favoriteLists';
import type { ReviewsState } from '../reviewStorage';
import type { DuelRecordView } from '../duelRecords';
import type { WorkshopRecordView } from '../workshopRecords';
import {
  COMPARE_RECENT_KEY,
  COMPARE_SELECTION_KEY,
  buildCompareHref,
  buildComparison,
  clearRecentComparisons,
  getCompareHighlights,
  isComparisonReady,
  loadCompareSelection,
  loadRecentComparisons,
  parseCompareIds,
  saveCompareSelection,
  saveRecentComparison,
  serializeCompareIds,
  toggleCompareSelection,
} from '../compareService';
import type { StorageLike } from '../storage';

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
  game({ id: 'puzzle-a', title: 'Puzzle Alpha', category: ['Puzzle', 'Logic'], tags: ['brain', 'logic'] }),
  game({ id: 'puzzle-b', title: 'Puzzle Beta', category: ['Puzzle', 'Relaxing'], tags: ['logic', 'calm'] }),
  game({ id: 'action-a', title: 'Action Alpha', category: ['Action', 'Duel'], tags: ['shooter'] }),
];

const PROGRESS: ProgressState = {
  version: 1,
  games: {
    'puzzle-a': {
      gameId: 'puzzle-a', playCount: 5, totalPlayDurationMs: 300000, highScore: 900,
      lastScore: 800, firstPlayedAt: 1, lastPlayedAt: 2, customProgress: null,
    },
    'action-a': {
      gameId: 'action-a', playCount: 2, totalPlayDurationMs: 60000, highScore: null,
      lastScore: 10, firstPlayedAt: 1, lastPlayedAt: 3, customProgress: null,
    },
  },
};

const FAVORITES: FavoriteListsState = {
  version: 1,
  activeListId: 'default',
  lists: [
    { id: 'default', name: 'My Favorites', gameIds: ['puzzle-a', 'action-a'], createdAt: 1, updatedAt: 1 },
    { id: 'list-2', name: 'Co-op', gameIds: ['action-a'], createdAt: 2, updatedAt: 2 },
  ],
};

const REVIEWS: ReviewsState = {
  version: 1,
  reviews: [
    { id: 'r1', gameId: 'puzzle-a', rating: 4, text: 'old', createdAt: 1, updatedAt: 1 },
    { id: 'r2', gameId: 'puzzle-a', rating: 5, text: 'new', createdAt: 2, updatedAt: 2 },
    { id: 'r3', gameId: 'puzzle-b', rating: 3, text: '', createdAt: 3, updatedAt: 3 },
  ],
};

const DUELS: DuelRecordView[] = [
  {
    gameId: 'action-a', title: 'Action Alpha', sideAName: 'P1', sideBName: 'P2',
    sideAWins: 3, sideBWins: 2, matches: 5, metricLabel: 'Best', metricValue: '99', accent: '#fff',
  },
];

const WORKSHOPS: WorkshopRecordView[] = [
  {
    gameId: 'puzzle-b', title: 'Puzzle Beta', prefix: 'ppw', bestScore: 500,
    completedCount: 4, dailyDays: 2, hasRecord: true,
  },
];

const INPUT = {
  progress: PROGRESS,
  favorites: FAVORITES,
  reviews: REVIEWS,
  duelRecords: DUELS,
  workshopRecords: WORKSHOPS,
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

describe('comparison URL', () => {
  it('parses, de-duplicates and caps at three games', () => {
    expect(parseCompareIds('?games=a,b,c')).toEqual(['a', 'b', 'c']);
    expect(parseCompareIds('?games=a,a,b,c,d')).toEqual(['a', 'b', 'c']);
    expect(parseCompareIds('?ids=x,y')).toEqual(['x', 'y']);
    expect(parseCompareIds('')).toEqual([]);
  });

  it('serializes and builds a shareable href', () => {
    expect(serializeCompareIds(['a', 'b'])).toBe('a,b');
    expect(buildCompareHref(['a', 'b'])).toBe('/compare?games=a,b');
    expect(buildCompareHref([])).toBe('/compare');
    const roundTrip = parseCompareIds(buildCompareHref(['puzzle-a', 'action-a']).split('?')[1]);
    expect(roundTrip).toEqual(['puzzle-a', 'action-a']);
  });

  it('requires 2–3 games', () => {
    expect(isComparisonReady(['a'])).toBe(false);
    expect(isComparisonReady(['a', 'b'])).toBe(true);
    expect(isComparisonReady(['a', 'b', 'c'])).toBe(true);
    expect(isComparisonReady(['a', 'b', 'c', 'd'])).toBe(false);
  });

  it('toggles selections and refuses a fourth game', () => {
    expect(toggleCompareSelection([], 'a')).toEqual(['a']);
    expect(toggleCompareSelection(['a'], 'a')).toEqual([]);
    expect(toggleCompareSelection(['a', 'b', 'c'], 'd')).toEqual(['a', 'b', 'c']);
  });
});

describe('selection and recent storage', () => {
  it('round-trips the current selection', () => {
    const storage = memoryStorage();
    expect(loadCompareSelection(storage)).toEqual([]);
    expect(saveCompareSelection(['a', 'b'], storage)).toEqual(['a', 'b']);
    expect(loadCompareSelection(storage)).toEqual(['a', 'b']);
    expect(JSON.parse(storage.getItem(COMPARE_SELECTION_KEY) || 'null').version).toBe(1);
  });

  it('sanitizes corrupt or legacy selection payloads', () => {
    expect(loadCompareSelection(memoryStorage({ [COMPARE_SELECTION_KEY]: '{broken' }))).toEqual([]);
    expect(loadCompareSelection(memoryStorage({ [COMPARE_SELECTION_KEY]: JSON.stringify({ version: 2, gameIds: ['a'] }) }))).toEqual([]);
  });

  it('stores recent comparisons newest-first, de-duplicates and caps history', () => {
    const storage = memoryStorage();
    expect(saveRecentComparison(['a'], storage)).toEqual([]);
    let recent = saveRecentComparison(['a', 'b'], storage, 1000);
    expect(recent).toHaveLength(1);
    recent = saveRecentComparison(['a', 'b'], storage, 2000);
    expect(recent).toHaveLength(1);
    expect(recent[0].createdAt).toBe(2000);
    for (let index = 0; index < 8; index += 1) {
      recent = saveRecentComparison(['a', `g${index}`], storage, 3000 + index);
    }
    expect(recent).toHaveLength(6);
    expect(recent[0].gameIds).toEqual(['a', 'g7']);
    expect(JSON.parse(storage.getItem(COMPARE_RECENT_KEY) || 'null').version).toBe(1);
    clearRecentComparisons(storage);
    expect(loadRecentComparisons(storage)).toEqual([]);
  });

  it('ignores corrupt recent payloads', () => {
    expect(loadRecentComparisons(memoryStorage({ [COMPARE_RECENT_KEY]: 'nope' }))).toEqual([]);
    expect(loadRecentComparisons(memoryStorage({
      [COMPARE_RECENT_KEY]: JSON.stringify({ version: 1, sets: [{ id: 'x', gameIds: ['one'], createdAt: 1 }] }),
    }))).toEqual([]);
  });
});

describe('comparison builder', () => {
  it('joins metadata, ratings, favorites, progress and zone records', () => {
    const columns = buildComparison(GAMES, INPUT);
    expect(columns).toHaveLength(3);
    const puzzleA = columns[0];
    expect(puzzleA.categories).toEqual(['Puzzle', 'Logic']);
    expect(puzzleA.tags).toEqual(['brain', 'logic']);
    expect(puzzleA.rating).toEqual({ average: 4.5, count: 2 });
    expect(puzzleA.yourRating).toBe(5);
    expect(puzzleA.favorite).toBe(true);
    expect(puzzleA.favoriteLists).toEqual(['My Favorites']);
    expect(puzzleA.progress?.playCount).toBe(5);
    expect(puzzleA.duel).toBeNull();
    expect(puzzleA.workshop).toBeNull();
    expect(puzzleA.playerModes).toContain('single');
  });

  it('maps the latest rating and every local zone record', () => {
    const action = buildComparison([GAMES[2]], INPUT)[0];
    expect(action.favoriteLists).toEqual(['My Favorites', 'Co-op']);
    expect(action.duel?.matches).toBe(5);
    expect(action.duel?.metricValue).toBe('99');
    expect(action.progress?.highScore).toBeNull();

    const puzzleB = buildComparison([GAMES[1]], INPUT)[0];
    expect(puzzleB.workshop?.bestScore).toBe(500);
    expect(puzzleB.workshop?.completedCount).toBe(4);
    expect(puzzleB.yourRating).toBe(3);
  });

  it('handles games with no local data', () => {
    const column = buildComparison([game({ id: 'fresh', title: 'Fresh' })], INPUT)[0];
    expect(column.rating).toEqual({ average: null, count: 0 });
    expect(column.yourRating).toBeNull();
    expect(column.favorite).toBe(false);
    expect(column.favoriteLists).toEqual([]);
    expect(column.progress).toBeNull();
    expect(column.duel).toBeNull();
    expect(column.workshop).toBeNull();
  });

  it('computes best-rated, most-played and shared facets', () => {
    const highlights = getCompareHighlights(buildComparison(GAMES, INPUT));
    expect(highlights.bestRatingIds).toEqual(['puzzle-a']);
    expect(highlights.mostPlayedIds).toEqual(['puzzle-a']);
    expect(highlights.sharedCategories).toEqual(['Puzzle']);
    expect(highlights.sharedTags).toEqual(['logic']);
  });

  it('does not mutate its inputs (regression)', () => {
    const before = JSON.stringify({ GAMES, INPUT });
    buildComparison(GAMES, INPUT);
    expect(JSON.stringify({ GAMES, INPUT })).toBe(before);
  });
});
