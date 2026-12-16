import type { Game } from '../types';

export type PlayerMode = 'single' | 'two-player' | 'multiplayer';

export const PLAYER_MODE_LABELS: Record<PlayerMode, string> = {
  single: 'Single Player',
  'two-player': 'Two Player',
  multiplayer: 'Multiplayer',
};

/** Split "A,B" strings and arrays into individual category labels. */
export function splitGameCategories(category: Game['category']): string[] {
  const raw = Array.isArray(category) ? category : [category];
  const result: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'string') continue;
    for (const part of entry.split(',')) {
      const trimmed = part.trim();
      if (trimmed && !result.includes(trimmed)) result.push(trimmed);
    }
  }
  return result;
}

function haystackFor(game: Game): string {
  return [
    game.title,
    game.description,
    ...splitGameCategories(game.category),
    ...game.tags,
  ]
    .join(' ')
    .toLowerCase();
}

/**
 * Infer supported player modes from metadata. The catalog has no dedicated
 * players field, so we use conservative category/tag/description signals:
 * - Duel / Local Multiplayer and 1v1-ish tags => two-player
 * - Multiplayer / .io signals => multiplayer
 * - explicit solo/AI signals, or no versus signal at all => single
 */
export function playerModesForGame(game: Game): PlayerMode[] {
  const haystack = haystackFor(game);
  const categories = splitGameCategories(game.category).map((value) => value.toLowerCase());
  const tags = game.tags.map((value) => value.toLowerCase());

  const twoPlayerSignal =
    categories.includes('duel') ||
    categories.includes('local multiplayer') ||
    tags.some((tag) =>
      ['1v1', 'local-multiplayer', 'two-player', '2-player', 'versus', 'pvp'].includes(tag),
    ) ||
    /\bduel\b|\b1v1\b|\btwo-player\b|\blocal multiplayer\b/.test(haystack);

  const multiplayerSignal =
    categories.includes('multiplayer') ||
    tags.some((tag) => ['multiplayer', 'online', 'io', 'mmo'].includes(tag)) ||
    /\.io\b|\bonline\b/.test(haystack);

  const soloSignal =
    tags.some((tag) => ['single-player', 'solo', 'ai', 'singleplayer'].includes(tag)) ||
    categories.includes('duel') ||
    (!twoPlayerSignal && !multiplayerSignal);

  const modes: PlayerMode[] = [];
  if (soloSignal) modes.push('single');
  if (twoPlayerSignal) modes.push('two-player');
  if (multiplayerSignal) modes.push('multiplayer');
  if (modes.length === 0) modes.push('single');
  return modes;
}
