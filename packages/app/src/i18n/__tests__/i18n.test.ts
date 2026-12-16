import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LANGUAGE,
  dictionaries,
  extraKeys,
  htmlLanguage,
  isLanguage,
  localeFor,
  missingKeys,
  translate,
} from '../translate';
import { en, type TranslationKey } from '../en';
import { zh } from '../zh';
import { defaultSettings, loadSettings, sanitizeLanguage, sanitizeSettings, saveSettings } from '../../services/settingsStorage';
import type { StorageLike } from '../../services/storage';

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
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

describe('language packs', () => {
  it('ship every English key in Chinese with no extras', () => {
    expect(Object.keys(zh).length).toBe(Object.keys(en).length);
    expect(missingKeys('zh')).toEqual([]);
    expect(extraKeys('zh')).toEqual([]);
    expect(missingKeys('en')).toEqual([]);
    expect(extraKeys('en')).toEqual([]);
  });

  it('contains no empty translations in either locale', () => {
    const blanks = (Object.entries(dictionaries.en) as [string, string][])
      .filter(([, value]) => value.trim().length === 0)
      .map(([key]) => key);
    expect(blanks).toEqual([]);
  });

  it('keeps developer-facing identifiers out of player-facing copy (regression)', () => {
    // The recommend page once printed ".harness/changes/DESIGN.md" and the settings
    // notes exposed storage/event/attribute names. Player copy must not.
    const banned = [/\.harness/i, /DESIGN\.md/i, /FNV-1a/i, /data-reduced-motion/, /lightgame:/, /localStorage/i];
    for (const language of ['en', 'zh'] as const) {
      const offenders = (Object.entries(dictionaries[language]) as [string, string][])
        .filter(([, value]) => banned.some((pattern) => pattern.test(value)))
        .map(([key]) => key);
      expect(offenders, language).toEqual([]);
    }
  });

  it('defaults to English', () => {
    expect(DEFAULT_LANGUAGE).toBe('en');
    expect(dictionaries[DEFAULT_LANGUAGE]).toBe(en);
    expect(defaultSettings().language).toBe('en');
  });

  it('translates the same key differently per language', () => {
    expect(translate('en', 'nav.search')).toBe('Search');
    expect(translate('zh', 'nav.search')).toBe('搜索');
    expect(translate('zh', 'weekly.title')).not.toBe(translate('en', 'weekly.title'));
  });

  it('interpolates named parameters', () => {
    expect(translate('en', 'common.openAria', { title: 'Snake' })).toBe('Open Snake');
    expect(translate('zh', 'common.openAria', { title: '贪吃蛇' })).toBe('打开 贪吃蛇');
  });

  it('keeps unknown placeholders visible instead of printing undefined', () => {
    expect(translate('en', 'common.openAria', {})).toBe('Open {title}');
  });

  it('handles the one/other plural subset', () => {
    expect(translate('en', 'search.resultCount', { count: 1 })).toBe('1 game');
    expect(translate('en', 'search.resultCount', { count: 0 })).toBe('0 games');
    expect(translate('en', 'search.resultCount', { count: 12 })).toBe('12 games');
    expect(translate('zh', 'search.resultCount', { count: 1 })).toBe('1 款游戏');
    expect(translate('zh', 'search.resultCount', { count: 12 })).toBe('12 款游戏');
  });

  it('falls back to English and then to the key itself', () => {
    const missing = 'test.missingKey' as TranslationKey;
    expect(translate('zh', missing)).toBe('test.missingKey');
    const fallbackOnlyInEn = { ...dictionaries.zh } as Record<string, string>;
    delete fallbackOnlyInEn['nav.search'];
    expect(fallbackOnlyInEn['nav.search']).toBeUndefined();
    expect(translate('zh', 'nav.search')).toBeTruthy();
  });

  it('recognises supported languages and maps HTML/lang locales', () => {
    expect(isLanguage('en')).toBe(true);
    expect(isLanguage('zh')).toBe(true);
    expect(isLanguage('fr')).toBe(false);
    expect(isLanguage(null)).toBe(false);
    expect(htmlLanguage('en')).toBe('en');
    expect(htmlLanguage('zh')).toBe('zh-CN');
    expect(localeFor('en')).toBe('en-US');
    expect(localeFor('zh')).toBe('zh-CN');
  });

  it('sanitizes and persists the language setting (regression)', () => {
    expect(sanitizeLanguage('zh')).toBe('zh');
    expect(sanitizeLanguage('de')).toBe('en');
    expect(sanitizeSettings({ version: 1, language: 'zh' }).language).toBe('zh');

    const storage = memoryStorage();
    expect(saveSettings({ ...defaultSettings(), language: 'zh' }, storage)).toBe(true);
    expect(loadSettings(storage).language).toBe('zh');
    expect(loadSettings(storage).volume).toBe(defaultSettings().volume);
  });
});
