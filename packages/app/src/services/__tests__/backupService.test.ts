import { describe, expect, it } from 'vitest';
import {
  BACKUP_SCHEMA,
  BACKUP_VERSION,
  collectEntries,
  computeChecksum,
  createBackup,
  deleteAllLocalData,
  exportBackupJson,
  getStorageStats,
  importBackup,
  parseBackupJson,
  validateBackup,
} from '../backupService';
import type { StorageLike } from '../storage';

function enumerableStorage(initial: Record<string, string> = {}): StorageLike & { snapshot: () => Record<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    get length() {
      return data.size;
    },
    key: (index: number) => [...data.keys()][index] ?? null,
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

function nonEnumerableStorage(initial: Record<string, string> = {}): StorageLike {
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

describe('backup envelope', () => {
  it('collects all entries and computes a stable checksum', () => {
    const storage = enumerableStorage({
      'lightgame-progress': '{"version":1}',
      'favs.lists': '{"version":1}',
    });
    const entries = collectEntries(storage);
    expect(entries).toEqual({ 'lightgame-progress': '{"version":1}', 'favs.lists': '{"version":1}' });
    expect(computeChecksum(entries)).toMatch(/^[0-9a-f]{8}$/);
    expect(computeChecksum({ a: '1', b: '2' })).toBe(computeChecksum({ b: '2', a: '1' }));
    expect(computeChecksum({ a: '1' })).not.toBe(computeChecksum({ a: '2' }));
  });

  it('creates an envelope with schema, version, count and timestamp', () => {
    const backup = createBackup(enumerableStorage({ a: '1', b: '2' }), 1_800_000_000_000);
    expect(backup.schema).toBe(BACKUP_SCHEMA);
    expect(backup.version).toBe(BACKUP_VERSION);
    expect(backup.entryCount).toBe(2);
    expect(backup.entries).toEqual({ a: '1', b: '2' });
    expect(backup.exportedAt).toBe(new Date(1_800_000_000_000).toISOString());
    expect(backup.checksum).toBe(computeChecksum(backup.entries));
    expect(JSON.parse(exportBackupJson(enumerableStorage({ a: '1' }), 1_800_000_000_000)).entryCount).toBe(1);
  });

  it('validates a good envelope and rejects tampering', () => {
    const good = createBackup(enumerableStorage({ a: '1', b: '2' }), 1_800_000_000_000);
    expect(validateBackup(good).ok).toBe(true);
    expect(validateBackup({ ...good, entries: { a: '1', b: 'tampered' } }).errors[0]).toContain('Checksum mismatch');
    expect(validateBackup({ ...good, entryCount: 99 }).errors[0]).toContain('entry count');
    expect(validateBackup({ ...good, checksum: 'nope' }).ok).toBe(false);
    expect(validateBackup({ ...good, schema: 'other' }).ok).toBe(false);
    expect(validateBackup({ ...good, version: 2 }).ok).toBe(false);
    expect(validateBackup({ ...good, exportedAt: 'not-a-date' }).ok).toBe(false);
    expect(validateBackup({ ...good, entries: { a: 1 } }).ok).toBe(false);
    expect(validateBackup(null).ok).toBe(false);
  });

  it('parses JSON safely', () => {
    const good = createBackup(enumerableStorage({ a: '1' }), 1_800_000_000_000);
    const parsed = parseBackupJson(JSON.stringify(good));
    expect(parsed.ok).toBe(true);
    expect(parseBackupJson('{broken').errors).toEqual(['Backup is not valid JSON.']);
  });
});

describe('backup import', () => {
  it('restores every entry into an empty storage (round-trip)', () => {
    const source = enumerableStorage({ a: '1', b: '2', 'lightgame-favorites': '["x"]' });
    const backup = createBackup(source, 1_800_000_000_000);
    const target = enumerableStorage();
    const result = importBackup(backup, target, 'replace');
    expect(result).toEqual({ ok: true, errors: [], imported: 3, removed: 0 });
    expect(target.snapshot()).toEqual(source.snapshot());
  });

  it('replace mode removes pre-existing keys first', () => {
    const backup = createBackup(enumerableStorage({ a: '1' }), 1_800_000_000_000);
    const target = enumerableStorage({ old: 'x', 'lightgame-progress': '{}' });
    const result = importBackup(backup, target, 'replace');
    expect(result.removed).toBe(2);
    expect(target.snapshot()).toEqual({ a: '1' });
  });

  it('merge mode preserves unrelated keys (regression)', () => {
    const backup = createBackup(enumerableStorage({ a: '1' }), 1_800_000_000_000);
    const target = enumerableStorage({ old: 'x', 'lightgame-progress': '{"version":1}' });
    const result = importBackup(backup, target, 'merge');
    expect(result.ok).toBe(true);
    expect(target.snapshot()).toEqual({ old: 'x', 'lightgame-progress': '{"version":1}', a: '1' });
  });

  it('refuses tampered backups without touching storage', () => {
    const backup = createBackup(enumerableStorage({ a: '1' }), 1_800_000_000_000);
    const target = enumerableStorage({ keep: 'yes' });
    const result = importBackup({ ...backup, entries: { a: 'tampered' } }, target, 'replace');
    expect(result.ok).toBe(false);
    expect(result.imported).toBe(0);
    expect(target.snapshot()).toEqual({ keep: 'yes' });
  });

  it('rejects replace imports when storage cannot enumerate keys', () => {
    const backup = createBackup(enumerableStorage({ a: '1' }), 1_800_000_000_000);
    const result = importBackup(backup, nonEnumerableStorage({ a: 'old' }), 'replace');
    expect(result.ok).toBe(false);
    expect(result.errors[0]).toContain('cannot enumerate');
  });

  it('handles empty backups', () => {
    const backup = createBackup(enumerableStorage(), 1_800_000_000_000);
    expect(backup.entryCount).toBe(0);
    expect(importBackup(backup, enumerableStorage({ old: 'x' }), 'replace')).toEqual({
      ok: true,
      errors: [],
      imported: 0,
      removed: 1,
    });
  });

  it('deletes every local key and reports the count', () => {
    const target = enumerableStorage({ 'lightgame-progress': '{}', favs: '[]', other: 'x' });
    expect(deleteAllLocalData(target)).toEqual({ ok: true, errors: [], removed: 3 });
    expect(target.snapshot()).toEqual({});
    // Deleting an already-empty storage is a no-op, not an error.
    expect(deleteAllLocalData(target)).toEqual({ ok: true, errors: [], removed: 0 });
  });

  it('refuses to delete when storage is unavailable or cannot be enumerated (regression)', () => {
    expect(deleteAllLocalData(null)).toEqual({ ok: false, errors: ['localStorage is unavailable.'], removed: 0 });
    const target = nonEnumerableStorage({ keep: 'yes' });
    const result = deleteAllLocalData(target);
    expect(result.ok).toBe(false);
    expect(result.errors[0]).toContain('cannot enumerate');
    expect(target.getItem('keep')).toBe('yes');
  });

  it('reports null storage and storage stats', () => {
    expect(importBackup(createBackup(enumerableStorage({ a: '1' })), null, 'replace').ok).toBe(false);
    expect(getStorageStats(enumerableStorage({ ab: '12', c: '3' }))).toEqual({ keys: 2, bytes: 6 });
    expect(getStorageStats(null)).toEqual({ keys: 0, bytes: 0 });
  });
});
