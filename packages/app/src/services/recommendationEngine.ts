/**
 * "For You" recommendation rules.
 *
 * The full weight table is documented in `.harness/changes/DESIGN.md`.
 * Everything here is deterministic and pure so the page can recompute on any
 * progress/favorite/rating change without a network call.
 */

import type { Game, ProgressState } from '../types';
import type { ReviewsState } from './reviewStorage';
import { splitGameCategories } from './gameTaxonomy';
import {
  getLocalStorage,
  readJson,
  writeJson,
  type StorageLike,
} from './storage';

export const DISMISSED_KEY = 'recm.dismissed';
export const DISMISSED_LIMIT = 100;
export const DEFAULT_RECOMMENDATION_LIMIT = 8;
export const RECOMMENDATION_VERSION = 1;

export type RecommendationKind = 'replay' | 'discover';

export interface RecommendationReason {
  label: string;
  points: number;
}

export interface RecommendationReasonCode {
  code: string;
  params?: Record<string, string | number>;
}

export interface Recommendation {
  game: Game;
  score: number;
  reasons: string[];
  reasonCodes: RecommendationReasonCode[];
  breakdown: RecommendationReason[];
  kind: RecommendationKind;
}

export interface RecommendationSignal {
  label: string;
  weight: number;
}

export interface RecommendationResult {
  recommendations: Recommendation[];
  coldStart: boolean;
  signals: {
    categories: RecommendationSignal[];
    tags: RecommendationSignal[];
  };
}

export interface RecommendationInput {
  games: Game[];
  progress: ProgressState;
  favoriteIds: string[];
  reviews: ReviewsState;
  dismissedIds?: string[];
  limit?: number;
  now?: number;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function varietyFor(gameId: string): number {
  return round1((hashString(gameId) % 1000) / 1000 * 0.6);
}

function addWeight(map: Map<string, number>, key: string, weight: number): void {
  const normalized = key.trim();
  if (!normalized) return;
  map.set(normalized, (map.get(normalized) ?? 0) + weight);
}

function topSignals(map: Map<string, number>, limit = 3): RecommendationSignal[] {
  return [...map.entries()]
    .filter(([, weight]) => weight > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([label, weight]) => ({ label, weight: round1(weight) }));
}

interface Affinity {
  categories: Map<string, number>;
  tags: Map<string, number>;
}

function buildAffinity(input: RecommendationInput, gameById: Map<string, Game>, now: number): Affinity {
  const categories = new Map<string, number>();
  const tags = new Map<string, number>();

  for (const entry of Object.values(input.progress.games)) {
    const game = gameById.get(entry.gameId);
    if (!game) continue;
    const plays = Math.max(0, Math.min(entry.playCount, 20));
    const recency = now - entry.lastPlayedAt < SEVEN_DAYS_MS ? 0.6 : 0;
    const weight = 0.4 + plays * 0.35 + recency;
    for (const category of splitGameCategories(game.category)) addWeight(categories, category, weight);
    for (const tag of game.tags) addWeight(tags, tag, weight * 0.6);
  }

  for (const id of input.favoriteIds) {
    const game = gameById.get(id);
    if (!game) continue;
    for (const category of splitGameCategories(game.category)) addWeight(categories, category, 1.5);
    for (const tag of game.tags) addWeight(tags, tag, 1);
  }

  for (const review of input.reviews.reviews) {
    const game = gameById.get(review.gameId);
    if (!game) continue;
    if (review.rating >= 4) {
      const boost = (review.rating - 3) * 1.2;
      for (const category of splitGameCategories(game.category)) addWeight(categories, category, boost);
      for (const tag of game.tags) addWeight(tags, tag, boost * 0.7);
    } else if (review.rating <= 2) {
      for (const category of splitGameCategories(game.category)) addWeight(categories, category, -1);
      for (const tag of game.tags) addWeight(tags, tag, -0.5);
    }
  }

  return { categories, tags };
}

function latestRatingByGame(reviews: ReviewsState): Map<string, number> {
  const latest = new Map<string, { rating: number; createdAt: number }>();
  for (const review of reviews.reviews) {
    const current = latest.get(review.gameId);
    if (!current || review.createdAt > current.createdAt) {
      latest.set(review.gameId, { rating: review.rating, createdAt: review.createdAt });
    }
  }
  return new Map([...latest.entries()].map(([gameId, value]) => [gameId, value.rating]));
}

function categoryPopularity(games: Game[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const game of games) {
    for (const category of splitGameCategories(game.category)) {
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }
  return counts;
}

/**
 * Weighted rule engine. Every recommendation carries 1–3 human-readable
 * reasons plus the numeric breakdown that produced its score.
 */
export function recommendGames(input: RecommendationInput): RecommendationResult {
  const now = input.now ?? Date.now();
  const limit = Math.max(1, Math.min(24, Math.floor(input.limit ?? DEFAULT_RECOMMENDATION_LIMIT)));
  const gameById = new Map(input.games.map((game) => [game.id, game]));
  const affinity = buildAffinity(input, gameById, now);
  const ratings = latestRatingByGame(input.reviews);
  const dismissed = new Set(input.dismissedIds ?? []);
  const played = input.progress.games;
  const favoriteIds = new Set(input.favoriteIds);
  const hasPositiveAffinity =
    [...affinity.categories.values()].some((weight) => weight > 0) ||
    [...affinity.tags.values()].some((weight) => weight > 0) ||
    favoriteIds.size > 0;
  const coldStart = !hasPositiveAffinity;
  const popularity = categoryPopularity(input.games);

  const scored: Recommendation[] = [];

  for (const game of input.games) {
    if (dismissed.has(game.id)) continue;
    const userRating = ratings.get(game.id);
    // Never recommend a game the visitor explicitly rated 1–2 stars.
    if (userRating !== undefined && userRating <= 2) continue;

    const categories = splitGameCategories(game.category);
    const breakdown: RecommendationReason[] = [];
    const reasons: string[] = [];
    const reasonCodes: RecommendationReasonCode[] = [];
    let score = 0;

    const add = (label: string, points: number, reason: string, code?: RecommendationReasonCode) => {
      if (points <= 0) return;
      score += points;
      breakdown.push({ label, points: round1(points) });
      if (reason && !reasons.includes(reason)) {
        reasons.push(reason);
        if (code) reasonCodes.push(code);
      }
    };

    if (coldStart) {
      const category = categories[0] ?? 'the catalog';
      const popularityScore = popularity.get(category) ?? 0;
      add('Catalog popularity', Math.min(6, popularityScore * 0.2), `Popular in ${category}`, { code: 'reasonPopular', params: { category } });
    } else {
      const categoryWeights = categories
        .map((category) => ({ category, weight: affinity.categories.get(category) ?? 0 }))
        .sort((a, b) => b.weight - a.weight);
      const bestCategory = categoryWeights[0];
      if (bestCategory && bestCategory.weight > 0) {
        add(
          'Category affinity',
          Math.min(9, bestCategory.weight * 1.1),
          `Because you play ${bestCategory.category} games`,
          { code: 'reasonCategory', params: { category: bestCategory.category } },
        );
      }

      const tagWeights = game.tags
        .map((tag) => ({ tag, weight: affinity.tags.get(tag) ?? 0 }))
        .sort((a, b) => b.weight - a.weight);
      const bestTag = tagWeights[0];
      if (bestTag && bestTag.weight > 0) {
        add(
          'Tag affinity',
          Math.min(7, bestTag.weight * 0.8),
          `Matches your #${bestTag.tag} interest`,
          { code: 'reasonTag', params: { tag: bestTag.tag } },
        );
      }
    }

    if (favoriteIds.has(game.id)) {
      add('Favorite', 2, 'Saved in your favorites', { code: 'reasonFavorite' });
    }
    if (userRating !== undefined && userRating >= 4) {
      add('Your rating', 3, `You rated it ${userRating}★`, { code: 'reasonRating', params: { rating: userRating } });
    }

    let kind: RecommendationKind = 'discover';
    const progressEntry = played[game.id];
    if (progressEntry) {
      kind = 'replay';
      // Prefer discovery: played games get a small penalty, but an old session
      // gets a "continue" nudge.
      score -= 2;
      breakdown.push({ label: 'Already played', points: -2 });
      if (now - progressEntry.lastPlayedAt > SEVEN_DAYS_MS) {
        add('Replay nudge', 2, "It's been a while since you played this", { code: 'reasonReplayOld' });
      } else {
        add('Replay nudge', 1, 'Pick up where you left off', { code: 'reasonReplayRecent' });
      }
    } else {
      add('New to you', 2, 'New to you', { code: 'reasonNew' });
    }

    const variety = varietyFor(game.id);
    score += variety;
    breakdown.push({ label: 'Variety balance', points: variety });

    if (reasons.length === 0) {
      reasons.push('A fresh pick from the catalog');
      reasonCodes.push({ code: 'reasonFresh' });
    }

    scored.push({
      game,
      score: round1(score),
      reasons: reasons.slice(0, 3),
      reasonCodes: reasonCodes.slice(0, 3),
      breakdown,
      kind,
    });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.game.title.localeCompare(b.game.title);
  });

  return {
    recommendations: scored.slice(0, limit),
    coldStart,
    signals: {
      categories: topSignals(affinity.categories),
      tags: topSignals(affinity.tags),
    },
  };
}

function sanitizeDismissed(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string') continue;
    const id = entry.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    result.push(id);
    if (result.length >= DISMISSED_LIMIT) break;
  }
  return result;
}

export function loadDismissed(
  storage: StorageLike | null = getLocalStorage(),
): string[] {
  return sanitizeDismissed(readJson<unknown>(storage, DISMISSED_KEY, []));
}

export function dismissRecommendation(
  gameId: string,
  storage: StorageLike | null = getLocalStorage(),
): string[] {
  const id = gameId.trim();
  const current = loadDismissed(storage);
  if (!id) return current;
  const next = sanitizeDismissed([id, ...current]);
  writeJson(storage, DISMISSED_KEY, next);
  return next;
}

export function clearDismissed(storage: StorageLike | null = getLocalStorage()): void {
  writeJson(storage, DISMISSED_KEY, []);
}
