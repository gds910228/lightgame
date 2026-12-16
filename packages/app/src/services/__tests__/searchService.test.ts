import { describe, expect, it } from 'vitest';
import type { Game } from '../../types';
import {
  addRecentSearch,
  buildSearchHref,
  clearRecentSearches,
  editDistance,
  fuzzyMatch,
  getSearchSuggestions,
  highlightSegments,
  isSubsequence,
  loadRecentSearches,
  normalizeText,
  readSearchQuery,
  searchGameCatalog,
  tokenizeQuery,
} from '../searchService';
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

const CATALOG: Game[] = [
  game({
    id: 'neon-puzzle',
    title: 'Neon Puzzle',
    description: 'Solve glowing blocks before the timer runs out.',
    category: ['Puzzle', 'Logic'],
    tags: ['neon', 'blocks', 'brain'],
  }),
  game({
    id: 'duel-tank-arena',
    title: 'Duel Tank Arena',
    description: 'Local two-player tank battle with AI tiers.',
    category: ['Duel', 'Action'],
    tags: ['tank', '1v1', 'local-multiplayer'],
  }),
  game({
    id: 'garden-relax',
    title: 'Garden Relax',
    description: 'A calm flower garden you can arrange at your own pace.',
    category: 'Relaxing',
    tags: ['flowers', 'calm'],
  }),
  game({
    id: 'cratecraft-workshop',
    title: 'Cratecraft Workshop',
    description: 'Push crates in a handcrafted sokoban puzzle.',
    category: ['Workshop', 'Puzzle'],
    tags: ['sokoban', 'level-editor'],
  }),
];

function memoryStorage(initial: Record<string, string> = {}): StorageLike {
  const data = new Map<string, string>(Object.entries(initial));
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

describe('search text normalization', () => {
  it('lower-cases, strips punctuation and collapses whitespace', () => {
    expect(normalizeText('  Neon-Puzzle!!  ')).toBe('neon puzzle');
    expect(normalizeText('Café Duel')).toBe('cafe duel');
  });

  it('tokenizes, de-duplicates and caps tokens', () => {
    expect(tokenizeQuery('Neon  neon PUZZLE')).toEqual(['neon', 'puzzle']);
    expect(tokenizeQuery('   ')).toEqual([]);
    expect(tokenizeQuery('a b c d e f g h').length).toBe(6);
  });

  it('computes edit distance and subsequence matches', () => {
    expect(editDistance('puzzle', 'puzzel')).toBe(2);
    expect(isSubsequence('pzl', 'puzzle')).toBe(true);
    expect(fuzzyMatch('neon puzzle', 'puzzel')).toBe(true);
    expect(fuzzyMatch('garden relax', 'zzz')).toBe(false);
  });
});

describe('search ranking', () => {
  it('ranks exact title matches above description matches', () => {
    const hits = searchGameCatalog(CATALOG, 'neon');
    expect(hits[0].game.id).toBe('neon-puzzle');
    expect(hits[0].matchedFields).toContain('title');
  });

  it('matches a partial title', () => {
    const hits = searchGameCatalog(CATALOG, 'tank');
    expect(hits.map((hit) => hit.game.id)).toContain('duel-tank-arena');
  });

  it('matches tags and categories', () => {
    expect(searchGameCatalog(CATALOG, 'sokoban')[0].game.id).toBe('cratecraft-workshop');
    expect(searchGameCatalog(CATALOG, 'relaxing')[0].game.id).toBe('garden-relax');
    expect(searchGameCatalog(CATALOG, 'relaxing')[0].matchedFields).toContain('category');
  });

  it('matches descriptions and survives a one-letter typo', () => {
    expect(searchGameCatalog(CATALOG, 'flower')[0].game.id).toBe('garden-relax');
    const typoHits = searchGameCatalog(CATALOG, 'puzzel');
    expect(typoHits.map((hit) => hit.game.id)).toContain('neon-puzzle');
    expect(typoHits.map((hit) => hit.game.id)).toContain('cratecraft-workshop');
  });

  it('requires every token to match (AND semantics)', () => {
    const hits = searchGameCatalog(CATALOG, 'neon puzzle');
    expect(hits.map((hit) => hit.game.id)).toEqual(['neon-puzzle']);
  });

  it('returns no hits for an empty or unrelated query', () => {
    expect(searchGameCatalog(CATALOG, '')).toEqual([]);
    expect(searchGameCatalog(CATALOG, 'quantum-basket-weaving')).toEqual([]);
  });

  it('does not mutate the input catalog (regression)', () => {
    const before = CATALOG.map((entry) => entry.id);
    searchGameCatalog(CATALOG, 'puzzle');
    expect(CATALOG.map((entry) => entry.id)).toEqual(before);
  });
});

describe('search suggestions', () => {
  it('suggests real tags/categories for a near-miss query', () => {
    const suggestions = getSearchSuggestions(CATALOG, 'puzzel', 6);
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.map((item) => item.label.toLowerCase())).toContain('puzzle');
  });

  it('uses catalog frequency for the empty state', () => {
    const suggestions = getSearchSuggestions(CATALOG, '', 10);
    const puzzle = suggestions.find((item) => item.label === 'Puzzle');
    expect(puzzle).toBeDefined();
    expect(puzzle?.count).toBe(2);
  });
});

describe('keyword highlighting', () => {
  it('marks case-insensitive matches and preserves surrounding text', () => {
    const segments = highlightSegments('Neon Puzzle neon', 'neon');
    expect(segments).toHaveLength(3);
    expect(segments[0]).toEqual({ text: 'Neon', match: true });
    expect(segments[1]).toEqual({ text: ' Puzzle ', match: false });
    expect(segments[2]).toEqual({ text: 'neon', match: true });
  });

  it('returns a single plain segment when nothing matches', () => {
    expect(highlightSegments('Garden Relax', 'tank')).toEqual([{ text: 'Garden Relax', match: false }]);
  });
});

describe('URL helpers keep legacy home search working (regression)', () => {
  it('reads both the new q parameter and the legacy search parameter', () => {
    expect(readSearchQuery('?q=neon')).toBe('neon');
    expect(readSearchQuery('?search=puzzle')).toBe('puzzle');
    expect(readSearchQuery('?search=duel&q=tank')).toBe('tank');
  });

  it('builds an encoded canonical search URL', () => {
    expect(buildSearchHref('neon puzzle')).toBe('/search?q=neon%20puzzle');
    expect(buildSearchHref('  ')).toBe('/search');
  });
});

describe('recent searches', () => {
  it('stores newest first, de-duplicates and caps at 8', () => {
    const storage = memoryStorage();
    for (let index = 0; index < 10; index += 1) {
      addRecentSearch(`query ${index}`, storage);
    }
    const recent = loadRecentSearches(storage);
    expect(recent).toHaveLength(8);
    expect(recent[0]).toBe('query 9');
    addRecentSearch('QUERY 9', storage);
    expect(loadRecentSearches(storage)).toHaveLength(8);
    expect(loadRecentSearches(storage)[0]).toBe('QUERY 9');
  });

  it('ignores corrupt payloads and clears on demand', () => {
    const storage = memoryStorage({ 'srch.recent': '{not json' });
    expect(loadRecentSearches(storage)).toEqual([]);
    addRecentSearch('sokoban', storage);
    expect(loadRecentSearches(storage)).toEqual(['sokoban']);
    clearRecentSearches(storage);
    expect(loadRecentSearches(storage)).toEqual([]);
  });
});
