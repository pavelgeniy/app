import { getLocales } from 'expo-localization';

export const LANGS = ['en', 'uk', 'ru', 'es', 'de', 'fr', 'it', 'pl', 'pt'] as const;
export type Lang = (typeof LANGS)[number];

/** Native names shown in the language picker. */
export const LANGUAGE_LABELS: Record<Lang, string> = {
  en: 'English',
  uk: 'Українська',
  ru: 'Русский',
  es: 'Español',
  de: 'Deutsch',
  fr: 'Français',
  it: 'Italiano',
  pl: 'Polski',
  pt: 'Português',
};

/** English names sent to the AI so it answers in the right language. */
export const LANGUAGE_NAMES: Record<Lang, string> = {
  en: 'English',
  uk: 'Ukrainian',
  ru: 'Russian',
  es: 'Spanish',
  de: 'German',
  fr: 'French',
  it: 'Italian',
  pl: 'Polish',
  pt: 'Portuguese',
};

/** Locale used for dates and numbers. */
export const LOCALES: Record<Lang, string> = {
  en: 'en-US',
  uk: 'uk-UA',
  ru: 'ru-RU',
  es: 'es-ES',
  de: 'de-DE',
  fr: 'fr-FR',
  it: 'it-IT',
  pl: 'pl-PL',
  pt: 'pt-PT',
};

export function deviceLanguage(): Lang {
  try {
    for (const l of getLocales()) {
      const code = (l.languageCode ?? '').toLowerCase();
      if ((LANGS as readonly string[]).includes(code)) return code as Lang;
    }
  } catch {
    // fall through
  }
  return 'en';
}

