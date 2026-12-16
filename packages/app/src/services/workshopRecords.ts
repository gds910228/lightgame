/**
 * Read the local record keys written by the eight Creation Workshop games.
 * The games use a shared `<prefix>.best` / `.completed` / `.daily` convention
 * but the payload shapes differ, so parsing is intentionally tolerant.
 */

import {
  getLocalStorage,
  readString,
  type StorageLike,
} from './storage';

export interface WorkshopRecordView {
  gameId: string;
  title: string;
  prefix: string;
  bestScore: number | null;
  completedCount: number;
  dailyDays: number;
  hasRecord: boolean;
}

export interface WorkshopRecordSummary {
  activeGames: number;
  totalCompleted: number;
  topBest: number | null;
}

interface WorkshopConfig {
  gameId: string;
  title: string;
  prefix: string;
}

export const WORKSHOP_RECORD_CONFIG: WorkshopConfig[] = [
  { gameId: 'cratecraft-workshop', title: 'Cratecraft Workshop', prefix: 'cfw' },
  { gameId: 'leapforge-workshop', title: 'Leapforge Workshop', prefix: 'lfw' },
  { gameId: 'marble-relay-workshop', title: 'Marble Relay Workshop', prefix: 'mrw' },
  { gameId: 'numa-grid-workshop', title: 'Numa Grid Workshop', prefix: 'ngw' },
  { gameId: 'penta-patch-workshop', title: 'Penta Patch Workshop', prefix: 'ppw' },
  { gameId: 'pinlight-workshop', title: 'Pinlight Pinball Workshop', prefix: 'plw' },
  { gameId: 'puttforge-workshop', title: 'Puttforge Workshop', prefix: 'pfw' },
  { gameId: 'tiltmaze-workshop', title: 'Tiltmaze Workshop', prefix: 'tmw' },
];

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return null;
}

function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function collectScores(value: unknown, depth = 0): number[] {
  if (depth > 4 || value === null || value === undefined) return [];
  const direct = toNumber(value);
  if (direct !== null) return [direct];
  if (Array.isArray(value)) {
    return value.flatMap((entry) => collectScores(entry, depth + 1));
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if ('score' in record) {
      const score = toNumber(record.score);
      return score !== null ? [score] : [];
    }
    if ('best' in record) {
      return collectScores(record.best, depth + 1);
    }
    return Object.values(record).flatMap((entry) => collectScores(entry, depth + 1));
  }
  return [];
}

function parseBest(raw: string | null): number | null {
  if (!raw) return null;
  const direct = toNumber(raw);
  if (direct !== null) return direct;
  const parsed = parseJson(raw);
  if (parsed === null) return null;
  const scores = collectScores(parsed);
  return scores.length ? Math.max(...scores) : null;
}

function parseCompleted(raw: string | null): number {
  if (!raw) return 0;
  const direct = toNumber(raw);
  if (direct !== null) return Math.max(0, Math.floor(direct));
  const parsed = parseJson(raw);
  if (parsed === null) return 0;
  if (Array.isArray(parsed)) return parsed.filter((entry) => entry !== null && entry !== undefined).length;
  if (typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>;
    if (Array.isArray(record.completed)) return record.completed.length;
    return Object.values(record).filter((entry) => entry !== null && entry !== undefined && entry !== false).length;
  }
  return 0;
}

function parseDailyDays(raw: string | null): number {
  if (!raw) return 0;
  const parsed = parseJson(raw);
  if (parsed === null) return 0;
  if (Array.isArray(parsed)) return parsed.length;
  if (typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>;
    if (Array.isArray(record.dates)) return record.dates.length;
    return Object.values(record).filter(Boolean).length;
  }
  return 0;
}

export function loadWorkshopRecords(
  storage: StorageLike | null = getLocalStorage(),
): WorkshopRecordView[] {
  return WORKSHOP_RECORD_CONFIG.map((config) => {
    const bestScore = parseBest(readString(storage, `${config.prefix}.best`, '') || null);
    const completedCount = parseCompleted(readString(storage, `${config.prefix}.completed`, '') || null);
    const dailyDays = parseDailyDays(readString(storage, `${config.prefix}.daily`, '') || null);
    return {
      ...config,
      bestScore,
      completedCount,
      dailyDays,
      hasRecord: bestScore !== null || completedCount > 0 || dailyDays > 0,
    };
  });
}

export function summarizeWorkshopRecords(records: WorkshopRecordView[]): WorkshopRecordSummary {
  let activeGames = 0;
  let totalCompleted = 0;
  let topBest: number | null = null;

  for (const record of records) {
    if (record.hasRecord) activeGames += 1;
    totalCompleted += record.completedCount;
    if (record.bestScore !== null && (topBest === null || record.bestScore > topBest)) {
      topBest = record.bestScore;
    }
  }

  return { activeGames, totalCompleted, topBest };
}
