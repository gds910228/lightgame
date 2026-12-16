/**
 * Global player settings: volume, mute and reduced-motion preference.
 * Stored under `setg.settings`; the settings page also exports/imports a full
 * localStorage backup (see backupService.ts).
 */

import {
  getLocalStorage,
  isRecord,
  readJson,
  writeJson,
  type StorageLike,
} from './storage';

export const SETTINGS_STORAGE_KEY = 'setg.settings';
export const SETTINGS_EVENT = 'lightgame:settings-changed';

export type ReduceMotionSetting = 'system' | 'on' | 'off';
export type Language = 'en' | 'zh';

export interface LightGameSettings {
  version: 1;
  volume: number; // 0–1
  mute: boolean;
  reduceMotion: ReduceMotionSetting;
  language: Language;
}

export function defaultSettings(): LightGameSettings {
  return { version: 1, volume: 0.7, mute: false, reduceMotion: 'system', language: 'en' };
}

export function sanitizeVolume(value: unknown, fallback = 0.7): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

export function sanitizeReduceMotion(value: unknown): ReduceMotionSetting {
  return value === 'on' || value === 'off' || value === 'system' ? value : 'system';
}

export function sanitizeLanguage(value: unknown): Language {
  return value === 'zh' ? 'zh' : 'en';
}

export function sanitizeSettings(raw: unknown): LightGameSettings {
  if (!isRecord(raw) || raw.version !== 1) return defaultSettings();
  return {
    version: 1,
    volume: sanitizeVolume(raw.volume),
    mute: raw.mute === true,
    reduceMotion: sanitizeReduceMotion(raw.reduceMotion),
    language: sanitizeLanguage(raw.language),
  };
}

export function loadSettings(storage: StorageLike | null = getLocalStorage()): LightGameSettings {
  return sanitizeSettings(readJson<unknown>(storage, SETTINGS_STORAGE_KEY, null));
}

export function saveSettings(
  settings: LightGameSettings,
  storage: StorageLike | null = getLocalStorage(),
): boolean {
  const saved = writeJson(storage, SETTINGS_STORAGE_KEY, settings);
  if (saved && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: settings }));
  }
  return saved;
}

/** Resolve the tri-state preference against the OS media query. */
export function resolveReduceMotion(
  setting: ReduceMotionSetting,
  systemPrefersReducedMotion: boolean,
): boolean {
  if (setting === 'on') return true;
  if (setting === 'off') return false;
  return systemPrefersReducedMotion;
}

/** Effective player-facing volume after mute. */
export function effectiveVolume(settings: LightGameSettings): number {
  return settings.mute ? 0 : settings.volume;
}
