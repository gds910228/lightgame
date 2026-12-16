/**
 * Full local-data backup for the Settings Center.
 *
 * Envelope: { schema, version, exportedAt, entryCount, entries, checksum }.
 * The checksum is a deterministic FNV-1a hash over sorted key/value pairs, so
 * a truncated or hand-edited backup is rejected before it can overwrite data.
 */

import {
  getLocalStorage,
  isRecord,
  listStorageKeys,
  type StorageLike,
} from './storage';

export const BACKUP_SCHEMA = 'lightgame-backup';
export const BACKUP_VERSION = 1;

export type ImportMode = 'replace' | 'merge';

export interface BackupEnvelope {
  schema: typeof BACKUP_SCHEMA;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  entryCount: number;
  entries: Record<string, string>;
  checksum: string;
}

export interface BackupValidation {
  ok: boolean;
  errors: string[];
  backup?: BackupEnvelope;
}

export interface BackupImportResult {
  ok: boolean;
  errors: string[];
  imported: number;
  removed: number;
}

export interface StorageStats {
  keys: number;
  bytes: number;
}

export function collectEntries(storage: StorageLike | null): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const key of listStorageKeys(storage)) {
    const value = storage?.getItem(key);
    if (typeof value === 'string') entries[key] = value;
  }
  return entries;
}

export function computeChecksum(entries: Record<string, string>): string {
  const keys = Object.keys(entries).sort();
  let hash = 0x811c9dc5;
  const feed = (text: string) => {
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
  };
  for (const key of keys) {
    feed(key);
    feed('\u0000');
    feed(entries[key]);
    feed('\u0001');
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function createBackup(
  storage: StorageLike | null = getLocalStorage(),
  now = Date.now(),
): BackupEnvelope {
  const entries = collectEntries(storage);
  return {
    schema: BACKUP_SCHEMA,
    version: BACKUP_VERSION,
    exportedAt: new Date(now).toISOString(),
    entryCount: Object.keys(entries).length,
    entries,
    checksum: computeChecksum(entries),
  };
}

export function exportBackupJson(
  storage: StorageLike | null = getLocalStorage(),
  now = Date.now(),
): string {
  return JSON.stringify(createBackup(storage, now), null, 2);
}

export function validateBackup(raw: unknown): BackupValidation {
  if (!isRecord(raw)) return { ok: false, errors: ['Backup must be a JSON object.'] };
  if (raw.schema !== BACKUP_SCHEMA) {
    return { ok: false, errors: [`Unsupported backup schema (expected "${BACKUP_SCHEMA}").`] };
  }
  if (raw.version !== BACKUP_VERSION) {
    return { ok: false, errors: [`Unsupported backup version (expected ${BACKUP_VERSION}).`] };
  }
  if (typeof raw.exportedAt !== 'string' || Number.isNaN(Date.parse(raw.exportedAt))) {
    return { ok: false, errors: ['Backup is missing a valid exportedAt timestamp.'] };
  }
  if (!isRecord(raw.entries)) {
    return { ok: false, errors: ['Backup entries must be an object of strings.'] };
  }
  const entries: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw.entries)) {
    if (typeof value !== 'string') {
      return { ok: false, errors: [`Entry "${key}" is not a string.`] };
    }
    entries[key] = value;
  }
  if (typeof raw.checksum !== 'string' || !/^[0-9a-f]{8}$/.test(raw.checksum)) {
    return { ok: false, errors: ['Backup checksum is missing or malformed.'] };
  }
  const actual = computeChecksum(entries);
  if (actual !== raw.checksum) {
    return { ok: false, errors: ['Checksum mismatch — the backup may be corrupted or edited.'] };
  }
  if (typeof raw.entryCount === 'number' && raw.entryCount !== Object.keys(entries).length) {
    return { ok: false, errors: ['Backup entry count does not match its contents.'] };
  }
  return {
    ok: true,
    errors: [],
    backup: {
      schema: BACKUP_SCHEMA,
      version: BACKUP_VERSION,
      exportedAt: raw.exportedAt,
      entryCount: Object.keys(entries).length,
      entries,
      checksum: raw.checksum,
    },
  };
}

export function parseBackupJson(text: string): BackupValidation {
  try {
    return validateBackup(JSON.parse(text));
  } catch {
    return { ok: false, errors: ['Backup is not valid JSON.'] };
  }
}

export function importBackup(
  raw: unknown,
  storage: StorageLike | null = getLocalStorage(),
  mode: ImportMode = 'replace',
): BackupImportResult {
  const validation = validateBackup(raw);
  if (!validation.ok || !validation.backup) {
    return { ok: false, errors: validation.errors, imported: 0, removed: 0 };
  }
  if (!storage) {
    return { ok: false, errors: ['localStorage is unavailable.'], imported: 0, removed: 0 };
  }

  let removed = 0;
  try {
    if (mode === 'replace') {
      if (typeof storage.key !== 'function' || typeof storage.length !== 'number') {
        return {
          ok: false,
          errors: ['This storage implementation cannot enumerate keys for a replace import.'],
          imported: 0,
          removed: 0,
        };
      }
      for (const key of listStorageKeys(storage)) {
        storage.removeItem(key);
        removed += 1;
      }
    }
    for (const [key, value] of Object.entries(validation.backup.entries)) {
      storage.setItem(key, value);
    }
  } catch {
    return { ok: false, errors: ['Writing the backup failed (storage may be full).'], imported: 0, removed };
  }

  return {
    ok: true,
    errors: [],
    imported: Object.keys(validation.backup.entries).length,
    removed,
  };
}

export function getStorageStats(storage: StorageLike | null = getLocalStorage()): StorageStats {
  let keys = 0;
  let bytes = 0;
  for (const key of listStorageKeys(storage)) {
    const value = storage?.getItem(key) ?? '';
    keys += 1;
    bytes += key.length + value.length;
  }
  return { keys, bytes };
}

export interface DeleteResult {
  ok: boolean;
  errors: string[];
  removed: number;
}

/**
 * Settings Center "delete all data": removes every key of the origin, i.e. the
 * same scope a backup covers. Mirrors the replace-import path so both stay in
 * sync (enumerate first, then delete; a failure mid-way reports what went).
 */
export function deleteAllLocalData(storage: StorageLike | null = getLocalStorage()): DeleteResult {
  if (!storage) return { ok: false, errors: ['localStorage is unavailable.'], removed: 0 };
  if (typeof storage.key !== 'function' || typeof storage.length !== 'number') {
    return { ok: false, errors: ['This storage implementation cannot enumerate keys.'], removed: 0 };
  }
  let removed = 0;
  try {
    for (const key of listStorageKeys(storage)) {
      storage.removeItem(key);
      removed += 1;
    }
  } catch {
    return { ok: false, errors: ['Deleting the local data failed.'], removed };
  }
  return { ok: true, errors: [], removed };
}
