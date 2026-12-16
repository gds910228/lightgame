import { describe, expect, it } from 'vitest';
import {
  SETTINGS_STORAGE_KEY,
  sanitizeLanguage,
  defaultSettings,
  effectiveVolume,
  loadSettings,
  resolveReduceMotion,
  sanitizeReduceMotion,
  sanitizeSettings,
  sanitizeVolume,
  saveSettings,
} from '../settingsStorage';
import type { StorageLike } from '../storage';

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

describe('settings defaults and sanitizing', () => {
  it('starts at 70% volume, unmuted, following the system motion preference', () => {
    expect(defaultSettings()).toEqual({ version: 1, volume: 0.7, mute: false, reduceMotion: 'system', language: 'en' });
  });

  it('clamps volume to 0–1 and rounds to two decimals', () => {
    expect(sanitizeVolume(0.333)).toBe(0.33);
    expect(sanitizeVolume(-1)).toBe(0);
    expect(sanitizeVolume(2)).toBe(1);
    expect(sanitizeVolume('0.4', 0.5)).toBe(0.5);
  });

  it('accepts only known motion modes', () => {
    expect(sanitizeReduceMotion('on')).toBe('on');
    expect(sanitizeReduceMotion('off')).toBe('off');
    expect(sanitizeReduceMotion('system')).toBe('system');
    expect(sanitizeReduceMotion('chaos')).toBe('system');
  });

  it('defaults language to English and accepts Chinese', () => {
    expect(sanitizeLanguage('zh')).toBe('zh');
    expect(sanitizeLanguage('en')).toBe('en');
    expect(sanitizeLanguage('fr')).toBe('en');
    expect(sanitizeSettings({ version: 1, language: 'zh' }).language).toBe('zh');
  });

  it('repairs unsupported or partial payloads', () => {
    expect(sanitizeSettings({ version: 2, volume: 0.2 })).toEqual(defaultSettings());
    expect(sanitizeSettings({ version: 1, volume: 5, mute: 'yes', reduceMotion: 'on' })).toEqual({
      version: 1,
      volume: 1,
      mute: false,
      reduceMotion: 'on',
      language: 'en',
    });
  });

  it('resolves manual overrides before the OS preference', () => {
    expect(resolveReduceMotion('on', false)).toBe(true);
    expect(resolveReduceMotion('on', true)).toBe(true);
    expect(resolveReduceMotion('off', true)).toBe(false);
    expect(resolveReduceMotion('off', false)).toBe(false);
    expect(resolveReduceMotion('system', true)).toBe(true);
    expect(resolveReduceMotion('system', false)).toBe(false);
  });

  it('computes effective volume after mute', () => {
    expect(effectiveVolume({ version: 1, volume: 0.8, mute: false, reduceMotion: 'system', language: 'en' })).toBe(0.8);
    expect(effectiveVolume({ version: 1, volume: 0.8, mute: true, reduceMotion: 'system', language: 'en' })).toBe(0);
  });
});

describe('settings persistence', () => {
  it('round-trips settings and ignores corrupt payloads', () => {
    const storage = memoryStorage();
    const settings = { version: 1 as const, volume: 0.25, mute: true, reduceMotion: 'on' as const, language: 'zh' as const };
    expect(saveSettings(settings, storage)).toBe(true);
    expect(loadSettings(storage)).toEqual(settings);
    expect(loadSettings(memoryStorage({ [SETTINGS_STORAGE_KEY]: '{broken' }))).toEqual(defaultSettings());
    expect(loadSettings(null)).toEqual(defaultSettings());
  });

  it('does not delete unrelated local keys (regression)', () => {
    const storage = memoryStorage({
      'lightgame-progress': '{"version":1,"games":{}}',
      'favs.lists': '{"version":1,"activeListId":"default","lists":[]}',
    });
    const before = storage.snapshot();
    saveSettings(defaultSettings(), storage);
    const after = storage.snapshot();
    expect(after['lightgame-progress']).toBe(before['lightgame-progress']);
    expect(after['favs.lists']).toBe(before['favs.lists']);
    expect(after[SETTINGS_STORAGE_KEY]).toContain('"volume":0.7');
  });
});
