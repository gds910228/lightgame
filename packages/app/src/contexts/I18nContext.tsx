import React, { createContext, useCallback, useContext, useEffect, useMemo, ReactNode } from 'react';
import { useSettings } from './SettingsContext';
import {
  DEFAULT_LANGUAGE,
  htmlLanguage,
  localeFor,
  translate,
  type Language,
  type TranslationKey,
} from '../i18n';

interface I18nContextType {
  language: Language;
  locale: string;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  setLanguage: (language: Language) => void;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { settings, updateSettings } = useSettings();
  const language = settings.language ?? DEFAULT_LANGUAGE;
  const locale = localeFor(language);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = htmlLanguage(language);
    }
  }, [language]);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => translate(language, key, params),
    [language],
  );

  const value = useMemo<I18nContextType>(() => ({
    language,
    locale,
    t,
    setLanguage: (next: Language) => updateSettings({ language: next }),
  }), [language, locale, t, updateSettings]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within an I18nProvider');
  return context;
};
