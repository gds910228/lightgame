import { describe, expect, it } from 'vitest';
import {
  WEEKLY_STORAGE_KEY,
  addDays,
  addDurationToWeekly,
  addPlayToWeekly,
  aggregateWeek,
  buildTopGameModel,
  buildWeeklyBarModel,
  defaultWeeklyState,
  getTrackingDays,
  getWeekDelta,
  getWeekOptions,
  loadWeeklyState,
  localDateKey,
  parseDateKey,
  recordWeeklyDuration,
  recordWeeklyPlay,
  saveWeeklyState,
  sanitizeWeeklyState,
  startOfWeek,
  weekDayKeys,
  weekLabel,
} from '../weeklyActivity';
import { buildExportFilename, exportSvgAsPng } from '../imageExport';
import type { StorageLike } from '../storage';

const MONDAY = new Date(2026, 0, 5, 12);
const TUESDAY = new Date(2026, 0, 6, 12);
const SUNDAY = new Date(2026, 0, 11, 12);
const NEXT_MONDAY = new Date(2026, 0, 12, 12);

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

describe('local date and week helpers', () => {
  it('formats and parses local date keys', () => {
    expect(localDateKey(MONDAY)).toBe('2026-01-05');
    const parsed = parseDateKey('2026-01-05');
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(0);
    expect(parsed?.getDate()).toBe(5);
    expect(parseDateKey('2026-02-31')).toBeNull();
    expect(parseDateKey('not-a-date')).toBeNull();
  });

  it('starts weeks on Monday in local time', () => {
    expect(localDateKey(startOfWeek(MONDAY))).toBe('2026-01-05');
    expect(localDateKey(startOfWeek(TUESDAY))).toBe('2026-01-05');
    expect(localDateKey(startOfWeek(SUNDAY))).toBe('2026-01-05');
  });

  it('produces seven ordered day keys and a readable label', () => {
    const keys = weekDayKeys(startOfWeek(TUESDAY));
    expect(keys).toHaveLength(7);
    expect(keys[0]).toBe('2026-01-05');
    expect(keys[6]).toBe('2026-01-11');
    expect(localDateKey(addDays(MONDAY, 7))).toBe('2026-01-12');
    expect(weekLabel(startOfWeek(SUNDAY))).toContain('Jan 5');
    expect(weekLabel(startOfWeek(SUNDAY))).toContain('Jan 11');
  });

  it('builds the last 12 week options with the current week last', () => {
    const options = getWeekOptions(TUESDAY.getTime(), 12);
    expect(options).toHaveLength(12);
    expect(options[0].offset).toBe(-11);
    expect(options[11].offset).toBe(0);
    expect(options[11].isCurrent).toBe(true);
    expect(options[11].startKey).toBe('2026-01-05');
  });
});

describe('daily activity recording', () => {
  it('records plays per day and per game', () => {
    let state = addPlayToWeekly(defaultWeeklyState(), 'game-a', MONDAY.getTime());
    state = addPlayToWeekly(state, 'game-a', MONDAY.getTime());
    state = addPlayToWeekly(state, 'game-b', TUESDAY.getTime());
    const monday = state.days['2026-01-05'];
    expect(monday.plays).toBe(2);
    expect(monday.games['game-a'].plays).toBe(2);
    expect(state.days['2026-01-06'].games['game-b'].plays).toBe(1);
    expect(state.startedAt).toBe(MONDAY.getTime());
  });

  it('accumulates duration on the same day and game', () => {
    let state = addDurationToWeekly(defaultWeeklyState(), 'game-a', 1000, MONDAY.getTime());
    state = addDurationToWeekly(state, 'game-a', 2000, MONDAY.getTime());
    state = addDurationToWeekly(state, 'game-b', 500, MONDAY.getTime());
    expect(state.days['2026-01-05'].durationMs).toBe(3500);
    expect(state.days['2026-01-05'].games['game-a'].durationMs).toBe(3000);
    expect(state.days['2026-01-05'].games['game-b'].durationMs).toBe(500);
  });

  it('ignores invalid or non-positive durations', () => {
    const initial = defaultWeeklyState();
    expect(addDurationToWeekly(initial, 'game-a', 0, MONDAY.getTime())).toBe(initial);
    expect(addDurationToWeekly(initial, 'game-a', -5, MONDAY.getTime())).toBe(initial);
    expect(addDurationToWeekly(initial, 'game-a', Number.NaN, MONDAY.getTime())).toBe(initial);
  });
});

describe('weekly aggregation', () => {
  function seeded() {
    let state = defaultWeeklyState(MONDAY.getTime());
    state = addPlayToWeekly(state, 'game-a', MONDAY.getTime());
    state = addPlayToWeekly(state, 'game-a', MONDAY.getTime());
    state = addDurationToWeekly(state, 'game-a', 600000, MONDAY.getTime());
    state = addPlayToWeekly(state, 'game-b', TUESDAY.getTime());
    state = addDurationToWeekly(state, 'game-b', 300000, TUESDAY.getTime());
    state = addPlayToWeekly(state, 'outside', NEXT_MONDAY.getTime());
    state = addDurationToWeekly(state, 'outside', 900000, NEXT_MONDAY.getTime());
    return state;
  }

  it('aggregates totals, active days and top games for one week', () => {
    const report = aggregateWeek(seeded(), TUESDAY);
    expect(report.weekStart).toBe('2026-01-05');
    expect(report.weekEnd).toBe('2026-01-11');
    expect(report.days).toHaveLength(7);
    expect(report.totalPlays).toBe(3);
    expect(report.totalDurationMs).toBe(900000);
    expect(report.activeDays).toBe(2);
    expect(report.topGames.map((game) => game.gameId)).toEqual(['game-a', 'game-b']);
    expect(report.topGames[0].durationMs).toBe(600000);
  });

  it('does not include adjacent weeks', () => {
    const report = aggregateWeek(seeded(), TUESDAY);
    expect(report.topGames.map((game) => game.gameId)).not.toContain('outside');
    expect(report.totalDurationMs).toBe(900000);
  });

  it('builds bar and top-game models with caps', () => {
    const report = aggregateWeek(seeded(), TUESDAY);
    const bars = buildWeeklyBarModel(report, 160);
    expect(bars).toHaveLength(7);
    expect(Math.max(...bars.map((bar) => bar.height))).toBe(160);
    expect(bars.find((bar) => bar.date === '2026-01-05')?.height).toBe(160);
    expect(bars.find((bar) => bar.date === '2026-01-07')?.height).toBe(0);
    const top = buildTopGameModel(report, 1);
    expect(top).toHaveLength(1);
    expect(top[0].percent).toBe(100);
  });

  it('computes week-over-week deltas', () => {
    const current = aggregateWeek(seeded(), TUESDAY);
    const previous = aggregateWeek(defaultWeeklyState(), startOfWeek(addDays(TUESDAY, -7)));
    const delta = getWeekDelta(current, previous);
    expect(delta.durationDeltaMs).toBe(900000);
    expect(delta.playsDelta).toBe(3);
    expect(delta.durationPercent).toBeNull();
    expect(getWeekDelta(current, current).durationPercent).toBe(0);
  });

  it('counts tracked days', () => {
    expect(getTrackingDays(seeded())).toBe(3);
  });
});

describe('weekly storage', () => {
  it('round-trips state and does not touch progress keys (regression)', () => {
    const storage = memoryStorage({ 'lightgame-progress': '{"version":1,"games":{}}' });
    const before = storage.snapshot();
    let state = recordWeeklyPlay('game-a', MONDAY.getTime(), storage);
    state = recordWeeklyDuration('game-a', 60000, MONDAY.getTime(), storage);
    expect(state.days['2026-01-05'].plays).toBe(1);
    expect(loadWeeklyState(storage).days['2026-01-05'].durationMs).toBe(60000);
    expect(JSON.parse(storage.getItem(WEEKLY_STORAGE_KEY) || 'null').version).toBe(1);
    expect(storage.snapshot()['lightgame-progress']).toBe(before['lightgame-progress']);
  });

  it('sanitizes corrupt state and invalid days', () => {
    expect(sanitizeWeeklyState(null)).toEqual(defaultWeeklyState());
    expect(sanitizeWeeklyState({ version: 2, days: {} }).days).toEqual({});
    const state = sanitizeWeeklyState({
      version: 1,
      startedAt: 10,
      days: {
        '2026-01-05': { plays: 2, durationMs: 1000, games: { 'game-a': { plays: 1, durationMs: 500 } } },
        'bad-date': { plays: 9, durationMs: 9, games: {} },
        '2026-01-06': { plays: -1, durationMs: -5, games: { '': { plays: 2 } } },
      },
    });
    expect(Object.keys(state.days)).toEqual(['2026-01-05', '2026-01-06']);
    expect(state.days['2026-01-06'].plays).toBe(0);
    expect(state.days['2026-01-06'].durationMs).toBe(0);
    expect(state.days['2026-01-05'].games['game-a'].durationMs).toBe(500);
  });

  it('returns default state when storage is missing', () => {
    expect(loadWeeklyState(null)).toEqual(defaultWeeklyState());
    expect(saveWeeklyState(defaultWeeklyState(), null)).toBe(false);
  });
});

describe('image export helpers', () => {
  it('builds safe dated filenames', () => {
    expect(buildExportFilename('Weekly Report', Date.UTC(2026, 0, 5))).toBe('Weekly-Report-2026-01-05.png');
    expect(buildExportFilename('', Date.UTC(2026, 0, 5), 'svg')).toBe('lightgame-2026-01-05.svg');
  });

  it('returns false when no SVG/document is available', async () => {
    await expect(exportSvgAsPng(null, 'x.png')).resolves.toBe(false);
  });
});
