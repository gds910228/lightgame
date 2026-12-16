/**
 * Local-only star ratings and text reviews.
 *
 * A visitor can leave multiple reviews per game; every review can be edited or
 * deleted. Ratings are aggregated into an average + count for list/detail UI.
 */

import {
  getLocalStorage,
  isRecord,
  readJson,
  writeJson,
  type StorageLike,
} from './storage';

export const REVIEWS_STORAGE_KEY = 'rate.reviews';
export const REVIEWS_EVENT = 'lightgame:reviews-changed';
export const REVIEW_TEXT_MAX = 500;

export type StarRating = 1 | 2 | 3 | 4 | 5;

export interface GameReview {
  id: string;
  gameId: string;
  rating: StarRating;
  text: string;
  createdAt: number;
  updatedAt: number;
}

export interface ReviewsState {
  version: 1;
  reviews: GameReview[];
}

export interface RatingSummary {
  average: number | null;
  count: number;
}

export interface ReviewInput {
  gameId: string;
  rating: number;
  text: string;
}

export interface ReviewMutationResult {
  state: ReviewsState;
  review: GameReview | null;
  error: string | null;
}

export function defaultReviewsState(): ReviewsState {
  return { version: 1, reviews: [] };
}

export function parseStarRating(value: unknown): StarRating | null {
  if (typeof value !== 'number' || !Number.isInteger(value)) return null;
  if (value < 1 || value > 5) return null;
  return value as StarRating;
}

export function sanitizeReviewText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, REVIEW_TEXT_MAX);
}

export function validateReviewInput(rating: unknown, text: unknown): { ok: boolean; error: string | null } {
  if (parseStarRating(rating) === null) {
    return { ok: false, error: 'Choose a star rating from 1 to 5.' };
  }
  if (typeof text === 'string' && text.length > REVIEW_TEXT_MAX) {
    return { ok: false, error: `Reviews are limited to ${REVIEW_TEXT_MAX} characters.` };
  }
  return { ok: true, error: null };
}

function sanitizeReview(raw: unknown): GameReview | null {
  if (!isRecord(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const gameId = typeof raw.gameId === 'string' ? raw.gameId.trim() : '';
  const rating = parseStarRating(raw.rating);
  if (!id || !gameId || rating === null) return null;
  const createdAt = typeof raw.createdAt === 'number' && raw.createdAt > 0 ? raw.createdAt : 0;
  const updatedAt = typeof raw.updatedAt === 'number' && raw.updatedAt > 0 ? raw.updatedAt : createdAt;
  return {
    id,
    gameId,
    rating,
    text: sanitizeReviewText(raw.text),
    createdAt,
    updatedAt,
  };
}

export function migrateReviews(raw: unknown): ReviewsState {
  if (!isRecord(raw) || raw.version !== 1 || !Array.isArray(raw.reviews)) {
    return defaultReviewsState();
  }
  const seen = new Set<string>();
  const reviews: GameReview[] = [];
  for (const entry of raw.reviews) {
    const review = sanitizeReview(entry);
    if (!review || seen.has(review.id)) continue;
    seen.add(review.id);
    reviews.push(review);
  }
  return { version: 1, reviews };
}

export function loadReviews(storage: StorageLike | null = getLocalStorage()): ReviewsState {
  return migrateReviews(readJson<unknown>(storage, REVIEWS_STORAGE_KEY, null));
}

function notifyReviewsChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(REVIEWS_EVENT));
  }
}

export function saveReviews(
  state: ReviewsState,
  storage: StorageLike | null = getLocalStorage(),
): boolean {
  const saved = writeJson(storage, REVIEWS_STORAGE_KEY, state);
  if (saved) notifyReviewsChanged();
  return saved;
}

function nextReviewId(state: ReviewsState, now: number): string {
  const base = `review-${now}`;
  if (!state.reviews.some((review) => review.id === base)) return base;
  let suffix = 1;
  while (state.reviews.some((review) => review.id === `${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export function addReview(
  state: ReviewsState,
  input: ReviewInput,
  now = Date.now(),
): ReviewMutationResult {
  const validation = validateReviewInput(input.rating, input.text);
  const gameId = input.gameId.trim();
  if (!gameId) return { state, review: null, error: 'A game is required.' };
  if (!validation.ok) return { state, review: null, error: validation.error };

  const review: GameReview = {
    id: nextReviewId(state, now),
    gameId,
    rating: parseStarRating(input.rating) as StarRating,
    text: sanitizeReviewText(input.text),
    createdAt: now,
    updatedAt: now,
  };
  return {
    state: { ...state, reviews: [...state.reviews, review] },
    review,
    error: null,
  };
}

export function updateReview(
  state: ReviewsState,
  reviewId: string,
  input: { rating: number; text: string },
  now = Date.now(),
): ReviewMutationResult {
  const existing = state.reviews.find((review) => review.id === reviewId);
  if (!existing) return { state, review: null, error: 'Review not found.' };
  const validation = validateReviewInput(input.rating, input.text);
  if (!validation.ok) return { state, review: null, error: validation.error };

  const updated: GameReview = {
    ...existing,
    rating: parseStarRating(input.rating) as StarRating,
    text: sanitizeReviewText(input.text),
    updatedAt: now,
  };
  return {
    state: {
      ...state,
      reviews: state.reviews.map((review) => (review.id === reviewId ? updated : review)),
    },
    review: updated,
    error: null,
  };
}

export function deleteReview(state: ReviewsState, reviewId: string): ReviewsState {
  if (!state.reviews.some((review) => review.id === reviewId)) return state;
  return { ...state, reviews: state.reviews.filter((review) => review.id !== reviewId) };
}

/** Newest first (creation order); editing does not jump a review to the top. */
export function getGameReviews(state: ReviewsState, gameId: string): GameReview[] {
  return state.reviews
    .filter((review) => review.gameId === gameId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getGameRatingSummary(state: ReviewsState, gameId: string): RatingSummary {
  const reviews = state.reviews.filter((review) => review.gameId === gameId);
  if (reviews.length === 0) return { average: null, count: 0 };
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  return {
    average: Math.round((sum / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}

export function getRatingDistribution(state: ReviewsState, gameId: string): Record<StarRating, number> {
  const distribution: Record<StarRating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const review of state.reviews) {
    if (review.gameId === gameId) distribution[review.rating] += 1;
  }
  return distribution;
}

/** Summaries for every game that has at least one review. */
export function getAllRatingSummaries(state: ReviewsState): Map<string, RatingSummary> {
  const sums = new Map<string, { total: number; count: number }>();
  for (const review of state.reviews) {
    const current = sums.get(review.gameId) ?? { total: 0, count: 0 };
    current.total += review.rating;
    current.count += 1;
    sums.set(review.gameId, current);
  }
  const result = new Map<string, RatingSummary>();
  for (const [gameId, value] of sums) {
    result.set(gameId, {
      average: Math.round((value.total / value.count) * 10) / 10,
      count: value.count,
    });
  }
  return result;
}

/** Subscribe to same-tab custom events and cross-tab storage events. */
export function subscribeReviews(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const handler = () => callback();
  window.addEventListener(REVIEWS_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(REVIEWS_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
