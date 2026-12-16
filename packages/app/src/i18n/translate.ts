import { en, type TranslationKey } from './en';
import { zh } from './zh';
import type { Language } from '../services/settingsStorage';

export type { Language } from '../services/settingsStorage';

export const DEFAULT_LANGUAGE: Language = 'en';
export const dictionaries: Record<Language, Record<TranslationKey, string>> = { en, zh };

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'zh';
}

export function htmlLanguage(language: Language): string {
  return language === 'zh' ? 'zh-CN' : 'en';
}

export function localeFor(language: Language): string {
  return language === 'zh' ? 'zh-CN' : 'en-US';
}

const PLURAL_PATTERN = /\{(\w+),\s*plural,\s*one\s*\{([^{}]*)\}\s*other\s*\{([^{}]*)\}\}/g;

/**
 * Translate a key with `{name}` interpolation and a minimal ICU-style
 * `{count, plural, one {…} other {…}}` subset. Missing keys fall back to
 * English, then to the key itself.
 */
export function translate(
  language: Language,
  key: TranslationKey,
  params: Record<string, string | number> = {},
): string {
  const dictionary = dictionaries[language] ?? en;
  const template = (dictionary as Record<string, string>)[key]
    ?? (en as Record<string, string>)[key]
    ?? key;

  const withPlural = template.replace(PLURAL_PATTERN, (_match, name: string, one: string, other: string) => {
    const value = params[name];
    return Number(value) === 1 ? one : other;
  });

  return withPlural.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = params[name];
    return value === undefined ? `{${name}}` : String(value);
  });
}

/** Keys present in English but missing from a language pack. */
export function missingKeys(language: Language): string[] {
  const dictionary = dictionaries[language] as Record<string, string>;
  return (Object.keys(en) as string[]).filter((key) => !(key in dictionary));
}

/** Keys present in a language pack but not in English. */
export function extraKeys(language: Language): string[] {
  const dictionary = dictionaries[language] as Record<string, string>;
  return Object.keys(dictionary).filter((key) => !(key in en));
}
