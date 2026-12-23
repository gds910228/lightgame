import type { ProgressState } from '../types';

export interface StoryCatalogEntry {
  id: string;
  prefix: string;
  endings: number;
}

/** Story Arcade catalogue. Kept in sync with packages/games metadata `storyPrefix` / `endingCount`. */
export const STORY_CATALOG: StoryCatalogEntry[] = [
  { id: 'glass-orchard', prefix: 'gor.', endings: 14 },
  { id: 'vanta-nine', prefix: 'vnt.', endings: 8 },
  { id: 'mountain-whispers', prefix: 'mtw.', endings: 7 },
  { id: 'thirty-day-startup', prefix: 'tds.', endings: 7 },
  { id: 'cat-multiverse', prefix: 'cat.', endings: 7 },
  { id: 'snowbound-manor', prefix: 'sbm.', endings: 8 },
  { id: 'sect-of-blades', prefix: 'wud.', endings: 7 },
  { id: 'day-loop', prefix: 'lop.', endings: 7 },
  { id: 'last-bus', prefix: 'bus.', endings: 7 },
  { id: 'dark-fairytales', prefix: 'fai.', endings: 8 },
];

export const TOTAL_STORY_ENDINGS = STORY_CATALOG.reduce((sum, item) => sum + item.endings, 0);

export function getStoryCatalogEntry(id: string): StoryCatalogEntry | undefined {
  return STORY_CATALOG.find((entry) => entry.id === id);
}

export function parseCollectedEndings(raw: unknown, maxEndings: number): string[] {
  if (!Array.isArray(raw)) return [];
  const limit = Math.max(0, Math.floor(maxEndings));
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string' || !item || out.includes(item)) continue;
    if (out.length >= limit) break;
    out.push(item);
  }
  return out;
}

export function readCollectedFromStorage(prefix: string, maxEndings: number): string[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(`${prefix}collect`);
    if (!raw) return [];
    return parseCollectedEndings(JSON.parse(raw), maxEndings);
  } catch {
    return [];
  }
}

export interface StoryGameProgress {
  id: string;
  prefix: string;
  total: number;
  collected: number;
  percent: number;
  completed: boolean;
  unlockedIds: string[];
}

export function getStoryGameProgress(
  game: { id: string; storyPrefix?: string; endingCount?: number },
  storage?: Pick<Storage, 'getItem'>
): StoryGameProgress {
  const entry = getStoryCatalogEntry(game.id);
  const prefix = game.storyPrefix || entry?.prefix || '';
  const total = Number.isFinite(game.endingCount) && (game.endingCount as number) > 0
    ? Math.floor(game.endingCount as number)
    : (entry?.endings || 0);
  let unlockedIds: string[] = [];
  if (prefix && total > 0) {
    try {
      const store = storage || (typeof localStorage !== 'undefined' ? localStorage : undefined);
      const raw = store?.getItem(`${prefix}collect`);
      const parsed = raw ? JSON.parse(raw) : [];
      unlockedIds = parseCollectedEndings(parsed, total);
    } catch {
      unlockedIds = [];
    }
  }
  const collected = unlockedIds.length;
  const percent = total > 0 ? Math.round((collected / total) * 100) : 0;
  return { id: game.id, prefix, total, collected, percent, completed: total > 0 && collected >= total, unlockedIds };
}

export interface StoryAchievementStats {
  storyCleared: boolean;
  storyAllEndings: boolean;
  storyCollectionRate: number;
  totalCollected: number;
  totalEndings: number;
  clearedGames: number;
  completedGames: number;
}

/**
 * Aggregates narrative achievements from site reporting data.
 * Games report each ending via `progress`/`event` frames; the site merges that data into
 * `customProgress` (`storyCleared`, `allEndings`, `storyEndings`, `collectionRate`).
 */
export function summarizeStoryProgress(progress: ProgressState | undefined): StoryAchievementStats {
  let storyCleared = false;
  let storyAllEndings = false;
  let totalCollected = 0;
  let clearedGames = 0;
  let completedGames = 0;
  for (const entry of STORY_CATALOG) {
    const cp = progress?.games?.[entry.id]?.customProgress || undefined;
    if (!cp) continue;
    const rawCount = cp.storyEndings ?? cp.endings ?? cp.storyCollected;
    const count = typeof rawCount === 'number' && Number.isFinite(rawCount)
      ? Math.max(0, Math.min(entry.endings, Math.floor(rawCount)))
      : 0;
    totalCollected += count;
    const cleared = cp.storyCleared === true || cp.allEndings === true || cp.lastEvent === 'story:first_clear' || count > 0;
    const all = cp.allEndings === true || cp.storyAllEndings === true || cp.lastEvent === 'story:all_endings' || (typeof cp.collectionRate === 'number' && cp.collectionRate >= 100) || (entry.endings > 0 && count >= entry.endings);
    if (cleared) { storyCleared = true; clearedGames++; }
    if (all) { storyAllEndings = true; completedGames++; }
  }
  const totalEndings = TOTAL_STORY_ENDINGS;
  const storyCollectionRate = totalEndings > 0 ? Math.min(100, Math.round((totalCollected / totalEndings) * 100)) : 0;
  return { storyCleared, storyAllEndings, storyCollectionRate, totalCollected, totalEndings, clearedGames, completedGames };
}

export function summarizeStoryProgressFromStorage(storage?: Pick<Storage, 'getItem'>): StoryAchievementStats {
  let totalCollected = 0;
  let storyCleared = false;
  let storyAllEndings = false;
  let clearedGames = 0;
  let completedGames = 0;
  for (const entry of STORY_CATALOG) {
    const raw = getStoryGameProgress({ id: entry.id }, storage);
    totalCollected += raw.collected;
    if (raw.collected > 0) { storyCleared = true; clearedGames++; }
    if (raw.total > 0 && raw.collected >= raw.total) { storyAllEndings = true; completedGames++; }
  }
  const totalEndings = TOTAL_STORY_ENDINGS;
  const storyCollectionRate = totalEndings > 0 ? Math.min(100, Math.round((totalCollected / totalEndings) * 100)) : 0;
  return { storyCleared, storyAllEndings, storyCollectionRate, totalCollected, totalEndings, clearedGames, completedGames };
}
