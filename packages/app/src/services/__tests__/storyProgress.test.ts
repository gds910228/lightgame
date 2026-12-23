import { describe, it, expect } from 'vitest';
import {
  STORY_CATALOG,
  TOTAL_STORY_ENDINGS,
  parseCollectedEndings,
  readCollectedFromStorage,
  getStoryGameProgress,
  summarizeStoryProgress,
  summarizeStoryProgressFromStorage,
} from '../storyProgress';
import { evaluateAchievements } from '../achievementEngine';
import type { ProgressState } from '../../types';

function memoryStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, value: string) => { map.set(key, value); },
  } as unknown as Pick<Storage, 'getItem'>;
}

function emptyProgress(): ProgressState {
  return { version: 1, games: {} };
}

describe('storyProgress catalog and storage parsing', () => {
  it('catalog contains 10 story games and 80 endings total', () => {
    expect(STORY_CATALOG).toHaveLength(10);
    expect(TOTAL_STORY_ENDINGS).toBe(80);
    expect(new Set(STORY_CATALOG.map((entry) => entry.id)).size).toBe(10);
    expect(new Set(STORY_CATALOG.map((entry) => entry.prefix)).size).toBe(10);
  });

  it('parseCollectedEndings filters invalid values, dedupes and clamps to ending count', () => {
    const parsed = parseCollectedEndings(['a', 'a', 3, '', 'b', 'c', 'd'], 2);
    expect(parsed).toEqual(['a', 'b']);
    expect(parseCollectedEndings(null, 5)).toEqual([]);
  });

  it('getStoryGameProgress reads localStorage with per-game prefix and computes gallery completion', () => {
    const storage = memoryStorage({ 'gor.collect': JSON.stringify(['true_dawn', 'leave_fog']) });
    const progress = getStoryGameProgress({ id: 'glass-orchard', storyPrefix: 'gor.', endingCount: 14 }, storage);
    expect(progress.collected).toBe(2);
    expect(progress.total).toBe(14);
    expect(progress.percent).toBe(14);
    expect(progress.completed).toBe(false);
    expect(progress.unlockedIds).toEqual(['true_dawn', 'leave_fog']);
    const fallback = getStoryGameProgress({ id: 'glass-orchard' }, memoryStorage());
    expect(fallback.total).toBe(14);
    expect(fallback.collected).toBe(0);
  });

  it('readCollectedFromStorage returns empty on corrupt JSON', () => {
    expect(readCollectedFromStorage('gor.', 14)).toEqual([]);
  });
});

describe('summarizeStoryProgress (site report protocol data)', () => {
  it('returns empty summary for fresh progress', () => {
    const stats = summarizeStoryProgress(emptyProgress());
    expect(stats.storyCleared).toBe(false);
    expect(stats.storyAllEndings).toBe(false);
    expect(stats.storyCollectionRate).toBe(0);
    expect(stats.totalCollected).toBe(0);
  });

  it('detects first clear, all endings and overall 100% from customProgress', () => {
    const progress = emptyProgress();
    progress.games['vanta-nine'] = {
      gameId: 'vanta-nine', playCount: 1, totalPlayDurationMs: 0, highScore: 0, lastScore: 0,
      firstPlayedAt: 1, lastPlayedAt: 1,
      customProgress: { storyCleared: true, storyEndings: 8, collectionRate: 100, allEndings: true, lastEvent: 'story:all_endings' },
    };
    let stats = summarizeStoryProgress(progress);
    expect(stats.storyCleared).toBe(true);
    expect(stats.storyAllEndings).toBe(true);
    expect(stats.totalCollected).toBe(8);
    expect(stats.storyCollectionRate).toBe(10);

    for (const entry of STORY_CATALOG) {
      progress.games[entry.id] = progress.games[entry.id] || {
        gameId: entry.id, playCount: 1, totalPlayDurationMs: 0, highScore: 0, lastScore: 0,
        firstPlayedAt: 1, lastPlayedAt: 1, customProgress: null,
      };
      progress.games[entry.id].customProgress = {
        storyCleared: true, storyEndings: entry.endings, collectionRate: 100, allEndings: true,
      };
    }
    stats = summarizeStoryProgress(progress);
    expect(stats.storyCollectionRate).toBe(100);
    expect(stats.totalCollected).toBe(80);
    expect(stats.clearedGames).toBe(10);
    expect(stats.completedGames).toBe(10);
  });

  it('summarizes directly from localStorage for the /stories landing page', () => {
    const raw: Record<string, string> = {};
    for (const entry of STORY_CATALOG) {
      raw[`${entry.prefix}collect`] = JSON.stringify(['ending-1']);
    }
    const stats = summarizeStoryProgressFromStorage(memoryStorage(raw));
    expect(stats.totalCollected).toBe(10);
    expect(stats.storyCollectionRate).toBe(13);
    expect(stats.clearedGames).toBe(10);
  });
});

describe('narrative achievements', () => {
  const NOW = 1_700_000_000_000;
  const base = {
    totalPlays: 0, distinctGamesPlayed: 0, totalPlayDurationMs: 0,
    maxPlayCount: 0, hasHighScore: false, favoritesCount: 0,
  };

  it('does not unlock narrative achievements before any story is cleared', () => {
    const r = evaluateAchievements(base, {}, NOW);
    expect(r.newlyUnlocked.map((u) => u.id)).not.toContain('story-first-clear');
    expect(r.newlyUnlocked.map((u) => u.id)).not.toContain('story-all-endings');
    expect(r.newlyUnlocked.map((u) => u.id)).not.toContain('story-collection-100');
  });

  it('unlocks the three narrative achievement types separately', () => {
    const first = evaluateAchievements({ ...base, storyCleared: true, storyCollectionRate: 5 }, {}, NOW);
    expect(first.newlyUnlocked.map((u) => u.id)).toContain('story-first-clear');
    expect(first.newlyUnlocked.map((u) => u.id)).not.toContain('story-all-endings');

    const all = evaluateAchievements({ ...base, storyCleared: true, storyAllEndings: true, storyCollectionRate: 20 }, {}, NOW);
    expect(all.newlyUnlocked.map((u) => u.id)).toEqual(expect.arrayContaining(['story-first-clear', 'story-all-endings']));
    expect(all.newlyUnlocked.map((u) => u.id)).not.toContain('story-collection-100');

    const full = evaluateAchievements({ ...base, storyCleared: true, storyAllEndings: true, storyCollectionRate: 100 }, {}, NOW);
    expect(full.newlyUnlocked.map((u) => u.id)).toEqual(expect.arrayContaining([
      'story-first-clear', 'story-all-endings', 'story-collection-100',
    ]));
  });
});
