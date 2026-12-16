import { describe, expect, it } from 'vitest';
import type { Game } from '../../types';
import {
  applyBrowseFilters,
  buildBrowseFacets,
  buildBrowseHref,
  deleteSavedFilter,
  getActiveFilterCount,
  isBrowseSort,
  isPlayerMode,
  loadSavedFilters,
  parseBrowseState,
  saveBrowseFilter,
  serializeBrowseState,
  stateFromSavedQuery,
  toggleBrowseValue,
} from '../browseFilters';
import { playerModesForGame, splitGameCategories } from '../gameTaxonomy';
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
    description: 'A glowing brain teaser.',
    category: ['Puzzle', 'Logic'],
    tags: ['neon', 'brain'],
  }),
  game({
    id: 'duel-tank-arena',
    title: 'Duel Tank Arena',
    description: 'Local two-player tank battle with AI tiers.',
    category: ['Duel', 'Action'],
    tags: ['1v1', 'local-multiplayer'],
  }),
  game({
    id: 'local-party',
    title: 'Local Party',
    description: 'Pass one device around the room.',
    category: ['Local Multiplayer', 'Arcade'],
    tags: ['multiplayer'],
  }),
  game({
    id: 'star-io',
    title: 'Star IO',
    description: 'Online arena against other players.',
    category: 'Arcade',
    tags: ['io', 'multiplayer'],
  }),
  game({
    id: 'garden-relax',
    title: 'Garden Relax',
    description: 'Arrange flowers at your own pace.',
    category: 'Relaxing',
    tags: ['flowers', 'calm'],
  }),
];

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

describe('player mode inference', () => {
  it('treats Duel games as solo + local two-player', () => {
    expect(playerModesForGame(CATALOG[1])).toEqual(['single', 'two-player']);
  });

  it('treats Local Multiplayer as two-player and .io as multiplayer', () => {
    expect(playerModesForGame(CATALOG[2])).toContain('two-player');
    expect(playerModesForGame(CATALOG[3])).toEqual(['multiplayer']);
  });

  it('defaults ordinary games to single-player', () => {
    expect(playerModesForGame(CATALOG[0])).toEqual(['single']);
    expect(playerModesForGame(CATALOG[4])).toEqual(['single']);
  });
});

describe('URL state', () => {
  it('parses and serializes every dimension deterministically', () => {
    const state = parseBrowseState('?q=tank&category=Puzzle,Action&tag=neon,brain&players=single,two-player&sort=title');
    expect(state).toEqual({
      query: 'tank',
      categories: ['Puzzle', 'Action'],
      tags: ['neon', 'brain'],
      players: ['single', 'two-player'],
      sort: 'title',
    });
    expect(serializeBrowseState(state)).toBe('q=tank&category=Puzzle%2CAction&tag=neon%2Cbrain&players=single%2Ctwo-player&sort=title');
    expect(parseBrowseState(serializeBrowseState(state))).toEqual(state);
  });

  it('ignores invalid players/sort values and de-duplicates csv entries', () => {
    const state = parseBrowseState('?players=wizard,single,single&sort=chaos&tag=neon,NEON');
    expect(state.players).toEqual(['single']);
    expect(state.sort).toBe('relevance');
    expect(state.tags).toEqual(['neon']);
  });

  it('does not steal the legacy home ?search= parameter (regression)', () => {
    expect(parseBrowseState('?search=tank').query).toBe('');
  });

  it('builds a shareable href', () => {
    expect(buildBrowseHref(parseBrowseState('?category=Puzzle&players=single'))).toBe(
      '/browse?category=Puzzle&players=single',
    );
    expect(buildBrowseHref(parseBrowseState(''))).toBe('/browse');
  });

  it('recognizes player/sort guards', () => {
    expect(isPlayerMode('single')).toBe(true);
    expect(isPlayerMode('wizard')).toBe(false);
    expect(isBrowseSort('rating')).toBe(true);
    expect(isBrowseSort('chaos')).toBe(false);
  });
});

describe('combined filtering', () => {
  const base = parseBrowseState('');

  it('ORs categories within the dimension', () => {
    const result = applyBrowseFilters(CATALOG, { ...base, categories: ['Puzzle', 'Relaxing'] });
    expect(result.map((gameItem) => gameItem.id).sort()).toEqual(['garden-relax', 'neon-puzzle']);
  });

  it('ORs tags within the dimension', () => {
    const result = applyBrowseFilters(CATALOG, { ...base, tags: ['neon', 'flowers'] });
    expect(result.map((gameItem) => gameItem.id).sort()).toEqual(['garden-relax', 'neon-puzzle']);
  });

  it('ANDs player modes and dimensions', () => {
    const bothModes = applyBrowseFilters(CATALOG, { ...base, players: ['single', 'two-player'] });
    expect(bothModes.map((gameItem) => gameItem.id)).toEqual(['duel-tank-arena']);

    const combined = applyBrowseFilters(CATALOG, {
      ...base,
      categories: ['Puzzle'],
      tags: ['neon'],
      players: ['single'],
    });
    expect(combined.map((gameItem) => gameItem.id)).toEqual(['neon-puzzle']);
  });

  it('combines keyword search with facets', () => {
    const result = applyBrowseFilters(CATALOG, {
      ...base,
      query: 'tank',
      categories: ['Duel'],
    });
    expect(result.map((gameItem) => gameItem.id)).toEqual(['duel-tank-arena']);
    expect(applyBrowseFilters(CATALOG, { ...base, query: 'tank', categories: ['Puzzle'] })).toEqual([]);
  });

  it('sorts by title and category', () => {
    const byTitle = applyBrowseFilters(CATALOG, { ...base, sort: 'title' });
    expect(byTitle[0].title).toBe('Duel Tank Arena');
    const byCategory = applyBrowseFilters(CATALOG, { ...base, sort: 'category' });
    expect(byCategory.map((gameItem) => splitGameCategories(gameItem.category)[0])).toEqual([
      'Arcade',
      'Duel',
      'Local Multiplayer',
      'Puzzle',
      'Relaxing',
    ]);
  });

  it('sorts by relevance when a query is present', () => {
    const result = applyBrowseFilters(CATALOG, { ...base, query: 'neon' });
    expect(result[0].id).toBe('neon-puzzle');
  });

  it('sorts by rating when a lookup is supplied', () => {
    const ratings = new Map([
      ['garden-relax', { average: 5, count: 4 }],
      ['neon-puzzle', { average: 4, count: 1 }],
    ]);
    const result = applyBrowseFilters(CATALOG, { ...base, sort: 'rating' }, ratings);
    expect(result[0].id).toBe('garden-relax');
    expect(result[1].id).toBe('neon-puzzle');
  });

  it('counts active filters', () => {
    expect(getActiveFilterCount(base)).toBe(0);
    expect(getActiveFilterCount(parseBrowseState('?q=x&category=Puzzle&tag=neon&players=single'))).toBe(4);
  });

  it('toggles a value case-insensitively without mutating the input', () => {
    const values = ['Puzzle'];
    const next = toggleBrowseValue(values, 'puzzle');
    expect(next).toEqual([]);
    expect(values).toEqual(['Puzzle']);
    expect(toggleBrowseValue(next, 'Action')).toEqual(['Action']);
  });
});

describe('facets', () => {
  it('counts categories, tags and player modes', () => {
    const facets = buildBrowseFacets(CATALOG);
    expect(facets.categories.find((item) => item.value === 'Puzzle')?.count).toBe(1);
    expect(facets.categories.find((item) => item.value === 'Arcade')?.count).toBe(2);
    expect(facets.tags.find((item) => item.value === 'neon')?.count).toBe(1);
    expect(facets.players.find((item) => item.value === 'single')?.count).toBe(3);
  });

  it('sorts facets by count then label', () => {
    const facets = buildBrowseFacets(CATALOG);
    expect(facets.categories[0].count).toBeGreaterThanOrEqual(facets.categories[facets.categories.length - 1].count);
  });

  it('keeps the existing comma-category split behavior (regression)', () => {
    expect(splitGameCategories('Action,Roguelite')).toEqual(['Action', 'Roguelite']);
    expect(splitGameCategories(['Puzzle, Logic', 'Puzzle'])).toEqual(['Puzzle', 'Logic']);
  });
});

describe('saved filters', () => {
  it('saves newest first, sanitizes names and deletes by id', () => {
    const storage = memoryStorage();
    saveBrowseFilter('  Puzzle night  ', 'category=Puzzle', storage, 1000);
    const saved = saveBrowseFilter('', 'tag=neon', storage, 2000);
    expect(saved).toHaveLength(2);
    expect(saved[0].query).toBe('tag=neon');
    expect(saved[0].name).toBe('Saved filter');
    expect(saved[1].name).toBe('Puzzle night');
    const afterDelete = deleteSavedFilter(saved[0].id, storage);
    expect(afterDelete).toHaveLength(1);
    expect(loadSavedFilters(storage)[0].name).toBe('Puzzle night');
  });

  it('avoids id collisions for filters saved at the same timestamp', () => {
    const storage = memoryStorage();
    saveBrowseFilter('One', 'q=a', storage, 5000);
    const saved = saveBrowseFilter('Two', 'q=b', storage, 5000);
    expect(saved[0].id).not.toBe(saved[1].id);
  });

  it('caps stored filters and ignores corrupt payloads', () => {
    const storage = memoryStorage({ 'brws.saved': '{broken' });
    expect(loadSavedFilters(storage)).toEqual([]);
    for (let index = 0; index < 15; index += 1) {
      saveBrowseFilter(`Filter ${index}`, `q=${index}`, storage, 1000 + index);
    }
    expect(loadSavedFilters(storage)).toHaveLength(12);
    expect(loadSavedFilters(storage)[0].name).toBe('Filter 14');
  });

  it('parses a saved query back into state', () => {
    const state = stateFromSavedQuery('category=Puzzle&players=single');
    expect(state.categories).toEqual(['Puzzle']);
    expect(state.players).toEqual(['single']);
  });
});
