import { describe, expect, it } from 'vitest';
import {
  WORKSHOP_RECORD_CONFIG,
  loadWorkshopRecords,
  summarizeWorkshopRecords,
  type WorkshopRecordView,
} from '../workshopRecords';
import type { StorageLike } from '../storage';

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

function record(over: Partial<WorkshopRecordView> & Pick<WorkshopRecordView, 'gameId' | 'title' | 'prefix'>): WorkshopRecordView {
  return {
    bestScore: null,
    completedCount: 0,
    dailyDays: 0,
    hasRecord: false,
    ...over,
  };
}

describe('workshop record config', () => {
  it('covers the eight Workshop games with unique prefixes', () => {
    expect(WORKSHOP_RECORD_CONFIG).toHaveLength(8);
    expect(new Set(WORKSHOP_RECORD_CONFIG.map((item) => item.prefix)).size).toBe(8);
    expect(WORKSHOP_RECORD_CONFIG.map((item) => item.gameId)).toContain('cratecraft-workshop');
  });
});

describe('workshop record parsing', () => {
  it('reads numeric best scores from local keys', () => {
    const records = loadWorkshopRecords(memoryStorage({
      'cfw.best': '12345',
      'lfw.best': '777.5',
      'mrw.best': '0',
    }));
    expect(records.find((item) => item.prefix === 'cfw')?.bestScore).toBe(12345);
    expect(records.find((item) => item.prefix === 'lfw')?.bestScore).toBe(777.5);
    expect(records.find((item) => item.prefix === 'mrw')?.bestScore).toBe(0);
  });

  it('takes the maximum score from per-level JSON maps', () => {
    const records = loadWorkshopRecords(memoryStorage({
      'ppw.best': JSON.stringify({
        'level-1': { score: 300, stars: 3, time: 9999 },
        'level-2': { score: 500, stars: 2, time: 120 },
      }),
    }));
    expect(records.find((item) => item.prefix === 'ppw')?.bestScore).toBe(500);
  });

  it('counts completed entries from arrays and objects', () => {
    const records = loadWorkshopRecords(memoryStorage({
      'ngw.completed': JSON.stringify(['a', 'b', 'c']),
      'ppw.completed': JSON.stringify({ a: true, b: true, c: false }),
      'tmw.completed': '4',
    }));
    expect(records.find((item) => item.prefix === 'ngw')?.completedCount).toBe(3);
    expect(records.find((item) => item.prefix === 'ppw')?.completedCount).toBe(2);
    expect(records.find((item) => item.prefix === 'tmw')?.completedCount).toBe(4);
  });

  it('counts daily challenge days', () => {
    const records = loadWorkshopRecords(memoryStorage({
      'mrw.daily': JSON.stringify({ version: 1, dates: ['2026-01-01', '2026-01-02'] }),
      'lfw.daily': JSON.stringify(['2026-01-03']),
    }));
    expect(records.find((item) => item.prefix === 'mrw')?.dailyDays).toBe(2);
    expect(records.find((item) => item.prefix === 'lfw')?.dailyDays).toBe(1);
  });

  it('marks missing, zero and corrupt records as inactive without throwing', () => {
    const records = loadWorkshopRecords(memoryStorage({
      'cfw.best': '{not json',
      'lfw.completed': 'null',
      'mrw.daily': 'garbage',
    }));
    expect(records).toHaveLength(8);
    expect(records.find((item) => item.prefix === 'cfw')?.hasRecord).toBe(false);
    expect(records.find((item) => item.prefix === 'lfw')?.hasRecord).toBe(false);
    expect(records.every((item) => Number.isFinite(item.completedCount))).toBe(true);
  });

  it('marks any positive signal as an active record', () => {
    const records = loadWorkshopRecords(memoryStorage({ 'plw.best': '42' }));
    const pinlight = records.find((item) => item.prefix === 'plw');
    expect(pinlight?.hasRecord).toBe(true);
    expect(pinlight?.bestScore).toBe(42);
  });
});

describe('workshop summary', () => {
  it('summarizes active games, completed total and top best', () => {
    const summary = summarizeWorkshopRecords([
      record({ gameId: 'a', title: 'A', prefix: 'aaa', bestScore: 100, completedCount: 3, dailyDays: 1, hasRecord: true }),
      record({ gameId: 'b', title: 'B', prefix: 'bbb', bestScore: 250, completedCount: 2, hasRecord: true }),
      record({ gameId: 'c', title: 'C', prefix: 'ccc' }),
    ]);
    expect(summary).toEqual({ activeGames: 2, totalCompleted: 5, topBest: 250 });
  });

  it('returns zeros for an empty record set', () => {
    expect(summarizeWorkshopRecords([])).toEqual({ activeGames: 0, totalCompleted: 0, topBest: null });
  });
});
