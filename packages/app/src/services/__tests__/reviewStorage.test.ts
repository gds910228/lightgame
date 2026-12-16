import { describe, expect, it } from 'vitest';
import {
  REVIEWS_STORAGE_KEY,
  REVIEW_TEXT_MAX,
  addReview,
  defaultReviewsState,
  deleteReview,
  getAllRatingSummaries,
  getGameRatingSummary,
  getGameReviews,
  getRatingDistribution,
  loadReviews,
  migrateReviews,
  parseStarRating,
  sanitizeReviewText,
  saveReviews,
  subscribeReviews,
  updateReview,
  validateReviewInput,
} from '../reviewStorage';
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

describe('review input validation', () => {
  it('accepts only integer ratings from 1 to 5', () => {
    expect(parseStarRating(1)).toBe(1);
    expect(parseStarRating(5)).toBe(5);
    expect(parseStarRating(0)).toBeNull();
    expect(parseStarRating(6)).toBeNull();
    expect(parseStarRating(3.5)).toBeNull();
    expect(parseStarRating('4')).toBeNull();
  });

  it('trims and caps review text', () => {
    expect(sanitizeReviewText('  hello   world  ')).toBe('hello world');
    expect(sanitizeReviewText('a'.repeat(REVIEW_TEXT_MAX + 20))).toHaveLength(REVIEW_TEXT_MAX);
    expect(sanitizeReviewText(42)).toBe('');
  });

  it('reports actionable validation errors', () => {
    expect(validateReviewInput(0, '')).toEqual({ ok: false, error: 'Choose a star rating from 1 to 5.' });
    expect(validateReviewInput(4, 'a'.repeat(REVIEW_TEXT_MAX + 1)).ok).toBe(false);
    expect(validateReviewInput(4, '')).toEqual({ ok: true, error: null });
  });
});

describe('review CRUD', () => {
  it('adds a review and exposes it through summaries', () => {
    const result = addReview(defaultReviewsState(), { gameId: 'game-a', rating: 4, text: 'Good fun' }, 1000);
    expect(result.error).toBeNull();
    expect(result.review?.rating).toBe(4);
    expect(result.state.reviews).toHaveLength(1);
    expect(getGameRatingSummary(result.state, 'game-a')).toEqual({ average: 4, count: 1 });
  });

  it('rejects an invalid rating without mutating state', () => {
    const initial = defaultReviewsState();
    const result = addReview(initial, { gameId: 'game-a', rating: 9, text: '' }, 1000);
    expect(result.error).toBeTruthy();
    expect(result.state).toBe(initial);
    expect(result.review).toBeNull();
  });

  it('computes rounded averages across multiple reviews', () => {
    let state = defaultReviewsState();
    state = addReview(state, { gameId: 'g', rating: 4, text: '' }, 1000).state;
    state = addReview(state, { gameId: 'g', rating: 5, text: '' }, 2000).state;
    expect(getGameRatingSummary(state, 'g')).toEqual({ average: 4.5, count: 2 });
    state = addReview(state, { gameId: 'g', rating: 4, text: '' }, 3000).state;
    expect(getGameRatingSummary(state, 'g')).toEqual({ average: 4.3, count: 3 });
  });

  it('edits a review without changing its count or game', () => {
    const added = addReview(defaultReviewsState(), { gameId: 'g', rating: 2, text: 'Meh' }, 1000);
    const id = added.review!.id;
    const updated = updateReview(added.state, id, { rating: 5, text: 'Actually great' }, 2000);
    expect(updated.error).toBeNull();
    expect(updated.state.reviews).toHaveLength(1);
    expect(updated.review?.rating).toBe(5);
    expect(updated.review?.text).toBe('Actually great');
    expect(updated.review?.createdAt).toBe(1000);
    expect(updated.review?.updatedAt).toBe(2000);
    expect(getGameRatingSummary(updated.state, 'g')).toEqual({ average: 5, count: 1 });
  });

  it('rejects edits for unknown reviews and invalid values', () => {
    const state = addReview(defaultReviewsState(), { gameId: 'g', rating: 3, text: '' }, 1000).state;
    expect(updateReview(state, 'missing', { rating: 4, text: '' }, 2000).error).toBe('Review not found.');
    expect(updateReview(state, state.reviews[0].id, { rating: 0, text: '' }, 2000).error).toBeTruthy();
  });

  it('deletes reviews and ignores unknown ids', () => {
    const added = addReview(defaultReviewsState(), { gameId: 'g', rating: 3, text: '' }, 1000);
    const deleted = deleteReview(added.state, added.review!.id);
    expect(deleted.reviews).toHaveLength(0);
    expect(deleteReview(deleted, 'missing')).toBe(deleted);
    expect(getGameRatingSummary(deleted, 'g')).toEqual({ average: null, count: 0 });
  });

  it('generates unique ids for reviews created at the same millisecond', () => {
    let state = defaultReviewsState();
    const first = addReview(state, { gameId: 'g', rating: 3, text: 'one' }, 5000);
    state = first.state;
    const second = addReview(state, { gameId: 'g', rating: 4, text: 'two' }, 5000);
    expect(first.review?.id).not.toBe(second.review?.id);
  });
});

describe('review listing and aggregation', () => {
  it('lists newest reviews first per game', () => {
    let state = defaultReviewsState();
    state = addReview(state, { gameId: 'a', rating: 3, text: 'older' }, 1000).state;
    state = addReview(state, { gameId: 'a', rating: 5, text: 'newer' }, 2000).state;
    state = addReview(state, { gameId: 'b', rating: 4, text: 'other' }, 3000).state;
    expect(getGameReviews(state, 'a').map((review) => review.text)).toEqual(['newer', 'older']);
    expect(getGameReviews(state, 'b')).toHaveLength(1);
    expect(getGameReviews(state, 'missing')).toEqual([]);
  });

  it('builds a 1–5 distribution and per-game summaries', () => {
    let state = defaultReviewsState();
    state = addReview(state, { gameId: 'a', rating: 5, text: '' }, 1000).state;
    state = addReview(state, { gameId: 'a', rating: 5, text: '' }, 2000).state;
    state = addReview(state, { gameId: 'a', rating: 1, text: '' }, 3000).state;
    state = addReview(state, { gameId: 'b', rating: 4, text: '' }, 4000).state;
    expect(getRatingDistribution(state, 'a')).toEqual({ 1: 1, 2: 0, 3: 0, 4: 0, 5: 2 });
    const summaries = getAllRatingSummaries(state);
    expect(summaries.get('a')).toEqual({ average: 3.7, count: 3 });
    expect(summaries.get('b')).toEqual({ average: 4, count: 1 });
    expect(summaries.has('c')).toBe(false);
  });
});

describe('storage migration and isolation', () => {
  it('migrates valid reviews and drops malformed entries', () => {
    const state = migrateReviews({
      version: 1,
      reviews: [
        { id: 'r1', gameId: 'g', rating: 5, text: 'ok', createdAt: 10, updatedAt: 10 },
        { id: 'r1', gameId: 'g', rating: 4, text: 'duplicate id', createdAt: 20, updatedAt: 20 },
        { id: 'r2', gameId: 'g', rating: 9, text: 'bad rating', createdAt: 30, updatedAt: 30 },
        { id: 'r3', gameId: '', rating: 3, text: 'bad game', createdAt: 40, updatedAt: 40 },
        'nope',
      ],
    });
    expect(state.reviews).toHaveLength(1);
    expect(state.reviews[0].text).toBe('ok');
    expect(migrateReviews({ version: 2, reviews: [] }).reviews).toEqual([]);
    expect(migrateReviews(null).reviews).toEqual([]);
  });

  it('round-trips through save/load', () => {
    const storage = memoryStorage();
    const added = addReview(defaultReviewsState(), { gameId: 'g', rating: 4, text: 'solid' }, 1000);
    expect(saveReviews(added.state, storage)).toBe(true);
    const loaded = loadReviews(storage);
    expect(loaded.reviews).toHaveLength(1);
    expect(loaded.reviews[0].text).toBe('solid');
    expect(JSON.parse(storage.getItem(REVIEWS_STORAGE_KEY) || 'null').version).toBe(1);
  });

  it('does not touch existing progress/favorites keys (regression)', () => {
    const storage = memoryStorage({
      'lightgame-progress': '{"version":1,"games":{}}',
      'lightgame-favorites': '["a"]',
      'favs.lists': '{"version":1,"activeListId":"default","lists":[]}',
    });
    const before = storage.snapshot();
    const added = addReview(defaultReviewsState(), { gameId: 'g', rating: 5, text: '' }, 1000);
    saveReviews(added.state, storage);
    const after = storage.snapshot();
    expect(after['lightgame-progress']).toBe(before['lightgame-progress']);
    expect(after['lightgame-favorites']).toBe(before['lightgame-favorites']);
    expect(after['favs.lists']).toBe(before['favs.lists']);
    expect(after[REVIEWS_STORAGE_KEY]).toContain('"rating":5');
  });

  it('handles missing storage and absent window subscriptions', () => {
    expect(loadReviews(null)).toEqual(defaultReviewsState());
    expect(saveReviews(defaultReviewsState(), null)).toBe(false);
    const unsubscribe = subscribeReviews(() => undefined);
    expect(typeof unsubscribe).toBe('function');
    unsubscribe();
  });
});
