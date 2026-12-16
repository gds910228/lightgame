/**
 * Global search for the LightGame catalog.
 *
 * Pure functions only: the page feeds in the games array and query string.
 * Matching is intentionally forgiving (substring, subsequence and one-edit
 * typos) because visitors type quickly on mobile.
 */

import type { Game } from '../types';
import { splitGameCategories } from './gameTaxonomy';
import {
  getLocalStorage,
  readJson,
  writeJson,
  type StorageLike,
} from './storage';

export const SEARCH_RECENT_KEY = 'srch.recent';
export const SEARCH_RECENT_LIMIT = 8;

export type SearchField = 'title' | 'description' | 'tag' | 'category';

export interface SearchHit {
  game: Game;
  score: number;
  matchedFields: SearchField[];
}

export interface SearchSuggestion {
  label: string;
  type: 'tag' | 'category' | 'title';
  count: number;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

const MAX_TOKENS = 6;
const MAX_QUERY_LENGTH = 80;

/** Lower-case, strip accents/punctuation and collapse whitespace. */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Split a query into normalized search tokens. */
export function tokenizeQuery(query: string): string[] {
  const normalized = normalizeText(query.slice(0, MAX_QUERY_LENGTH));
  if (!normalized) return [];
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const token of normalized.split(' ')) {
    if (token.length < 1 || seen.has(token)) continue;
    seen.add(token);
    tokens.push(token);
    if (tokens.length >= MAX_TOKENS) break;
  }
  return tokens;
}

/** Classic Levenshtein distance with an early exit for very different words. */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (Math.abs(a.length - b.length) > 2) return Math.max(a.length, b.length);

  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + cost,
      );
    }
    previous = current;
  }
  return previous[b.length];
}

/** Is `needle` an ordered subsequence of `haystack`? */
export function isSubsequence(needle: string, haystack: string): boolean {
  if (!needle) return true;
  let index = 0;
  for (const char of haystack) {
    if (char === needle[index]) index += 1;
    if (index === needle.length) return true;
  }
  return false;
}

/**
 * Fuzzy word match inside a normalized haystack. Substring hits win; short
 * needles also accept subsequence/typo matches.
 */
export function fuzzyMatch(haystack: string, needle: string): boolean {
  if (!haystack || !needle) return false;
  if (haystack.includes(needle)) return true;
  if (needle.length < 3) return false;

  for (const word of haystack.split(' ')) {
    if (!word) continue;
    if (word.includes(needle)) return true;
    if (isSubsequence(needle, word)) return true;
    const threshold = needle.length >= 6 ? 2 : 1;
    if (Math.abs(word.length - needle.length) <= threshold && editDistance(word, needle) <= threshold) {
      return true;
    }
  }
  return false;
}

function fieldsFor(game: Game): Record<SearchField, string[]> {
  return {
    title: [game.title],
    description: [game.description],
    tag: game.tags,
    category: splitGameCategories(game.category),
  };
}

function scoreToken(fields: Record<SearchField, string[]>, token: string): { score: number; matched: SearchField[] } {
  let score = 0;
  const matched: SearchField[] = [];

  const add = (field: SearchField, points: number) => {
    score += points;
    if (!matched.includes(field)) matched.push(field);
  };

  const normalizedTitle = normalizeText(fields.title.join(' '));
  if (normalizedTitle === token) {
    add('title', 18);
  } else if (normalizedTitle.split(' ').includes(token)) {
    add('title', 13);
  } else if (normalizedTitle.includes(token)) {
    add('title', 9);
  } else if (fuzzyMatch(normalizedTitle, token)) {
    add('title', 4.5);
  }

  for (const tag of fields.tag) {
    const normalizedTag = normalizeText(tag);
    if (normalizedTag === token) add('tag', 6);
    else if (normalizedTag.includes(token)) add('tag', 4);
    else if (fuzzyMatch(normalizedTag, token)) add('tag', 2);
  }

  for (const category of fields.category) {
    const normalizedCategory = normalizeText(category);
    if (normalizedCategory === token) add('category', 5);
    else if (normalizedCategory.includes(token)) add('category', 3.5);
    else if (fuzzyMatch(normalizedCategory, token)) add('category', 1.5);
  }

  const normalizedDescription = normalizeText(fields.description.join(' '));
  if (normalizedDescription.includes(token)) add('description', 2);
  else if (fuzzyMatch(normalizedDescription, token)) add('description', 0.5);

  return { score, matched };
}

/** Score one game against an already-tokenized query. */
export function scoreGame(game: Game, tokens: string[]): { score: number; matchedFields: SearchField[] } {
  if (tokens.length === 0) return { score: 0, matchedFields: [] };
  const fields = fieldsFor(game);
  const matchedFields: SearchField[] = [];
  let score = 0;

  for (const token of tokens) {
    const result = scoreToken(fields, token);
    if (result.matched.length === 0) {
      // Every token must match somewhere (AND semantics).
      return { score: 0, matchedFields: [] };
    }
    score += result.score;
    for (const field of result.matched) {
      if (!matchedFields.includes(field)) matchedFields.push(field);
    }
  }

  const normalizedTitle = normalizeText(game.title);
  if (tokens.every((token) => normalizedTitle.includes(token))) score += 6;
  if (tokens.length > 1 && normalizedTitle.includes(tokens.join(' '))) score += 8;

  return { score, matchedFields };
}

/** Search the catalog; empty queries return an empty list. */
export function searchGameCatalog(games: Game[], query: string): SearchHit[] {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return [];

  const hits: SearchHit[] = [];
  for (const game of games) {
    const result = scoreGame(game, tokens);
    if (result.score > 0) {
      hits.push({ game, score: result.score, matchedFields: result.matchedFields });
    }
  }

  return hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.game.title.localeCompare(b.game.title);
  });
}

function suggestionScore(candidate: string, token: string): number {
  const normalized = normalizeText(candidate);
  if (!normalized || normalized === token) return 0;
  if (normalized === token) return 6;
  if (normalized.startsWith(token)) return 4;
  if (normalized.includes(token)) return 3;
  if (token.includes(normalized)) return 2;
  if (isSubsequence(token, normalized)) return 1.5;
  if (token.length >= 3 && editDistance(normalized, token) <= 2) return 1.2;
  return 0;
}

/**
 * Suggest search terms for the empty state (no query) or a zero-result query.
 * Suggestions come from real tags/categories/titles in the catalog.
 */
export function getSearchSuggestions(games: Game[], query: string, limit = 6): SearchSuggestion[] {
  const tokens = tokenizeQuery(query);
  const counts = new Map<string, { type: SearchSuggestion['type']; count: number; label: string }>();

  const addCandidate = (label: string, type: SearchSuggestion['type']) => {
    const key = `${type}:${label.toLowerCase()}`;
    const current = counts.get(key);
    if (current) current.count += 1;
    else counts.set(key, { type, count: 1, label });
  };

  for (const game of games) {
    for (const tag of game.tags) addCandidate(tag, 'tag');
    for (const category of splitGameCategories(game.category)) addCandidate(category, 'category');
    addCandidate(game.title, 'title');
  }

  const scored: Array<SearchSuggestion & { rank: number }> = [];
  for (const value of counts.values()) {
    const label = value.label;
    if (tokens.length === 0) {
      scored.push({ label, type: value.type, count: value.count, rank: value.count });
      continue;
    }
    const rank = tokens.reduce((sum, token) => sum + suggestionScore(label, token), 0);
    if (rank > 0) {
      scored.push({ label, type: value.type, count: value.count, rank });
    }
  }

  const seen = new Set<string>();
  return scored
    .sort((a, b) => {
      if (b.rank !== a.rank) return b.rank - a.rank;
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label);
    })
    .filter((item) => {
      const key = item.label.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, Math.max(0, limit))
    .map(({ label, type, count }) => ({ label, type, count }));
}

/**
 * Split text into plain / highlighted segments for the query. Matching is
 * case-insensitive substring matching (fuzzy hits stay unhighlighted).
 */
export function highlightSegments(text: string, query: string): HighlightSegment[] {
  const tokens = tokenizeQuery(query);
  if (!text || tokens.length === 0) return [{ text, match: false }];

  const lower = text.toLowerCase();
  const ranges: Array<[number, number]> = [];
  for (const token of tokens) {
    if (!token) continue;
    let from = 0;
    while (from < lower.length) {
      const index = lower.indexOf(token, from);
      if (index === -1) break;
      ranges.push([index, index + token.length]);
      from = index + token.length;
    }
  }
  if (ranges.length === 0) return [{ text, match: false }];

  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: Array<[number, number]> = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) {
      last[1] = Math.max(last[1], range[1]);
    } else {
      merged.push([range[0], range[1]]);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) segments.push({ text: text.slice(cursor, start), match: false });
    segments.push({ text: text.slice(start, end), match: true });
    cursor = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: false });
  return segments;
}

/** Read the current query from a location search string (supports legacy ?search=). */
export function readSearchQuery(search: string): string {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  return (params.get('q') ?? params.get('search') ?? '').trim();
}

/** Build a canonical /search URL for a query. */
export function buildSearchHref(query: string): string {
  const trimmed = query.trim();
  return trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search';
}

function sanitizeRecent(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string') continue;
    const trimmed = entry.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
    if (result.length >= SEARCH_RECENT_LIMIT) break;
  }
  return result;
}

export function loadRecentSearches(storage: StorageLike | null = getLocalStorage()): string[] {
  return sanitizeRecent(readJson<unknown>(storage, SEARCH_RECENT_KEY, []));
}

export function addRecentSearch(
  query: string,
  storage: StorageLike | null = getLocalStorage(),
): string[] {
  const trimmed = query.trim();
  const current = loadRecentSearches(storage);
  if (!trimmed) return current;
  const next = sanitizeRecent([trimmed, ...current]);
  writeJson(storage, SEARCH_RECENT_KEY, next);
  return next;
}

export function clearRecentSearches(storage: StorageLike | null = getLocalStorage()): void {
  writeJson(storage, SEARCH_RECENT_KEY, []);
}
