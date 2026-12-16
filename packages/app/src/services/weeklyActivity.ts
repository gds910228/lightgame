/**
 * Daily play activity used by the weekly report. Local-date based, stored under
 * `wkly.days`; the weekly page renders pure SVG/CSS charts from this data.
 */

import {
  getLocalStorage,
  isRecord,
  readJson,
  writeJson,
  type StorageLike,
} from './storage';

export const WEEKLY_STORAGE_KEY = 'wkly.days';
export const WEEKLY_EVENT = 'lightgame:weekly-changed';
export const WEEK_DAY_COUNT = 7;

export interface GameDayStats {
  plays: number;
  durationMs: number;
}

export interface DayActivity {
  plays: number;
  durationMs: number;
  games: Record<string, GameDayStats>;
}

export interface WeeklyDaysState {
  version: 1;
  startedAt: number;
  days: Record<string, DayActivity>;
}

export interface WeekDayPoint {
  date: string;
  label: string;
  plays: number;
  durationMs: number;
}

export interface WeekGameTotal {
  gameId: string;
  plays: number;
  durationMs: number;
}

export interface WeekReport {
  weekStart: string;
  weekEnd: string;
  label: string;
  days: WeekDayPoint[];
  totalPlays: number;
  totalDurationMs: number;
  activeDays: number;
  topGames: WeekGameTotal[];
}

export interface WeekOption {
  offset: number;
  startKey: string;
  label: string;
  isCurrent: boolean;
}

export interface WeeklyBar {
  date: string;
  label: string;
  plays: number;
  durationMs: number;
  height: number;
  percent: number;
}

export interface TopGameBar {
  gameId: string;
  plays: number;
  durationMs: number;
  percent: number;
}

export interface WeekDelta {
  durationDeltaMs: number;
  playsDelta: number;
  durationPercent: number | null;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function defaultWeeklyState(now = 0): WeeklyDaysState {
  return { version: 1, startedAt: now, days: {} };
}

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

/** Monday 00:00 in local time. */
export function startOfWeek(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  const offset = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - offset);
  return result;
}

export function addDays(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export function weekDayKeys(weekStart: Date): string[] {
  return Array.from({ length: WEEK_DAY_COUNT }, (_, index) => localDateKey(addDays(weekStart, index)));
}

export function weekLabel(weekStart: Date, locale = 'en-US'): string {
  const end = addDays(weekStart, WEEK_DAY_COUNT - 1);
  const format = (date: Date) =>
    date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  return `${format(weekStart)} – ${format(end)}, ${end.getFullYear()}`;
}

export function dayLabel(dateKey: string, locale = 'en-US'): string {
  const date = parseDateKey(dateKey);
  if (!date) return '—';
  if (locale !== 'en-US') {
    return date.toLocaleDateString(locale, { weekday: 'short' });
  }
  return DAY_LABELS[date.getDay()];
}

function emptyDay(): DayActivity {
  return { plays: 0, durationMs: 0, games: {} };
}

export function addPlayToWeekly(state: WeeklyDaysState, gameId: string, now = Date.now()): WeeklyDaysState {
  const id = gameId.trim();
  if (!id) return state;
  const key = localDateKey(new Date(now));
  const day = state.days[key] ?? emptyDay();
  const game = day.games[id] ?? { plays: 0, durationMs: 0 };
  return {
    ...state,
    startedAt: state.startedAt || now,
    days: {
      ...state.days,
      [key]: {
        ...day,
        plays: day.plays + 1,
        games: { ...day.games, [id]: { ...game, plays: game.plays + 1 } },
      },
    },
  };
}

export function addDurationToWeekly(
  state: WeeklyDaysState,
  gameId: string,
  durationMs: number,
  now = Date.now(),
): WeeklyDaysState {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return state;
  const id = gameId.trim() || 'unknown';
  const key = localDateKey(new Date(now));
  const day = state.days[key] ?? emptyDay();
  const game = day.games[id] ?? { plays: 0, durationMs: 0 };
  return {
    ...state,
    startedAt: state.startedAt || now,
    days: {
      ...state.days,
      [key]: {
        ...day,
        durationMs: day.durationMs + durationMs,
        games: { ...day.games, [id]: { ...game, durationMs: game.durationMs + durationMs } },
      },
    },
  };
}

function sanitizeCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function sanitizeDuration(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

export function sanitizeWeeklyState(raw: unknown): WeeklyDaysState {
  if (!isRecord(raw) || raw.version !== 1 || !isRecord(raw.days)) return defaultWeeklyState();
  const days: Record<string, DayActivity> = {};
  for (const [key, value] of Object.entries(raw.days)) {
    if (!parseDateKey(key) || !isRecord(value)) continue;
    const games: Record<string, GameDayStats> = {};
    if (isRecord(value.games)) {
      for (const [gameId, stats] of Object.entries(value.games)) {
        if (!gameId.trim() || !isRecord(stats)) continue;
        games[gameId] = { plays: sanitizeCount(stats.plays), durationMs: sanitizeDuration(stats.durationMs) };
      }
    }
    days[key] = {
      plays: sanitizeCount(value.plays),
      durationMs: sanitizeDuration(value.durationMs),
      games,
    };
  }
  return {
    version: 1,
    startedAt: typeof raw.startedAt === 'number' && raw.startedAt > 0 ? raw.startedAt : 0,
    days,
  };
}

export function loadWeeklyState(storage: StorageLike | null = getLocalStorage()): WeeklyDaysState {
  return sanitizeWeeklyState(readJson<unknown>(storage, WEEKLY_STORAGE_KEY, null));
}

function notifyWeeklyChanged(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(WEEKLY_EVENT));
}

export function saveWeeklyState(
  state: WeeklyDaysState,
  storage: StorageLike | null = getLocalStorage(),
): boolean {
  const saved = writeJson(storage, WEEKLY_STORAGE_KEY, state);
  if (saved) notifyWeeklyChanged();
  return saved;
}

export function recordWeeklyPlay(
  gameId: string,
  now = Date.now(),
  storage: StorageLike | null = getLocalStorage(),
): WeeklyDaysState {
  const next = addPlayToWeekly(loadWeeklyState(storage), gameId, now);
  saveWeeklyState(next, storage);
  return next;
}

export function recordWeeklyDuration(
  gameId: string,
  durationMs: number,
  now = Date.now(),
  storage: StorageLike | null = getLocalStorage(),
): WeeklyDaysState {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return loadWeeklyState(storage);
  const next = addDurationToWeekly(loadWeeklyState(storage), gameId, durationMs, now);
  saveWeeklyState(next, storage);
  return next;
}

export function aggregateWeek(state: WeeklyDaysState, weekStartDate: Date, locale = 'en-US'): WeekReport {
  const weekStart = startOfWeek(weekStartDate);
  const keys = weekDayKeys(weekStart);
  const days: WeekDayPoint[] = keys.map((key) => {
    const day = state.days[key];
    return {
      date: key,
      label: dayLabel(key, locale),
      plays: day?.plays ?? 0,
      durationMs: day?.durationMs ?? 0,
    };
  });

  const gameTotals = new Map<string, WeekGameTotal>();
  for (const [key, day] of Object.entries(state.days)) {
    if (!keys.includes(key)) continue;
    for (const [gameId, stats] of Object.entries(day.games)) {
      const current = gameTotals.get(gameId) ?? { gameId, plays: 0, durationMs: 0 };
      current.plays += stats.plays;
      current.durationMs += stats.durationMs;
      gameTotals.set(gameId, current);
    }
  }

  return {
    weekStart: keys[0],
    weekEnd: keys[keys.length - 1],
    label: weekLabel(weekStart, locale),
    days,
    totalPlays: days.reduce((total, day) => total + day.plays, 0),
    totalDurationMs: days.reduce((total, day) => total + day.durationMs, 0),
    activeDays: days.filter((day) => day.plays > 0 || day.durationMs > 0).length,
    topGames: [...gameTotals.values()].sort(
      (a, b) => b.durationMs - a.durationMs || b.plays - a.plays || a.gameId.localeCompare(b.gameId),
    ),
  };
}

export function getWeekOptions(now = Date.now(), count = 12, locale = 'en-US'): WeekOption[] {
  const currentStart = startOfWeek(new Date(now));
  const options: WeekOption[] = [];
  for (let offset = -(count - 1); offset <= 0; offset += 1) {
    const start = addDays(currentStart, offset * 7);
    options.push({
      offset,
      startKey: localDateKey(start),
      label: weekLabel(start, locale),
      isCurrent: offset === 0,
    });
  }
  return options;
}

export function buildWeeklyBarModel(report: WeekReport, maxHeight = 160): WeeklyBar[] {
  const max = Math.max(...report.days.map((day) => day.durationMs), 1);
  return report.days.map((day) => {
    const percent = Math.round((day.durationMs / max) * 100);
    return {
      ...day,
      height: day.durationMs > 0 ? Math.max(6, Math.round((day.durationMs / max) * maxHeight)) : 0,
      percent,
    };
  });
}

export function buildTopGameModel(report: WeekReport, limit = 5): TopGameBar[] {
  const games = report.topGames.slice(0, Math.max(0, limit));
  const max = Math.max(...games.map((game) => game.durationMs), 1);
  return games.map((game) => ({
    ...game,
    percent: Math.round((game.durationMs / max) * 100),
  }));
}

export function getWeekDelta(current: WeekReport, previous: WeekReport): WeekDelta {
  const durationDeltaMs = current.totalDurationMs - previous.totalDurationMs;
  return {
    durationDeltaMs,
    playsDelta: current.totalPlays - previous.totalPlays,
    durationPercent:
      previous.totalDurationMs > 0
        ? Math.round((durationDeltaMs / previous.totalDurationMs) * 100)
        : current.totalDurationMs > 0
          ? null
          : 0,
  };
}

export function getTrackingDays(state: WeeklyDaysState): number {
  return Object.keys(state.days).length;
}
