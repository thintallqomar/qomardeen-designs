import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';

export const supportedLanguages = ['en', 'fr', 'es', 'de', 'pt', 'ru', 'yo', 'ha', 'ig', 'pcm', 'ar'] as const;
export type SupportedLanguage = typeof supportedLanguages[number];

export const languageNames: Record<SupportedLanguage, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  de: 'Deutsch',
  pt: 'Português',
  ru: 'Русский',
  yo: 'Yorùbá',
  ha: 'Hausa',
  ig: 'Igbo',
  pcm: 'Pidgin',
  ar: 'العربية',
};

export const languageFlags: Record<SupportedLanguage, string> = {
  en: 'gb',
  fr: 'fr',
  es: 'es',
  de: 'de',
  pt: 'pt',
  ru: 'ru',
  yo: 'ng',
  ha: 'ng',
  ig: 'ng',
  pcm: 'ng',
  ar: 'sa',
};

export const getFlagUrl = (lang: SupportedLanguage) =>
  `https://flagcdn.com/${languageFlags[lang]}.svg`;

export const rtlLanguages: SupportedLanguage[] = ['ar'];

const otherLocales = import.meta.glob(['./locales/*.json', '!./locales/en.json'], { import: 'default' });

/** Loads a language's file on demand (i18next "backend"). */
const lazyLocales = {
  type: 'backend' as const,
  init() { /* nothing to set up */ },
  read(lng: string, _ns: string, done: (err: unknown, data?: Record<string, unknown>) => void) {
    const load = otherLocales[`./locales/${lng}.json`];
    if (!load) { done(null, {}); return; }
    load().then(data => done(null, data as Record<string, unknown>), err => done(err));
  },
};

export const i18nReady = i18n
  .use(lazyLocales)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    // English ships with the page (it is also the fallback). Every other language is its own small file,
    // downloaded only when a visitor uses that language.
    resources: { en: { translation: en } },
    partialBundledLanguages: true,
    react: { useSuspense: false },
    fallbackLng: 'en',
    supportedLngs: supportedLanguages as unknown as string[],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['path', 'localStorage', 'navigator'],
      lookupFromPathIndex: 0,
      caches: ['localStorage'],
    },
  });

export default i18n;