import es from './locales/es.json';
import en from './locales/en.json';

export type Locale = 'es' | 'en';

type TranslationValue =
  | string
  | Record<string, string | Record<string, string | Record<string, string>>>;
type TranslationSection = Record<string, TranslationValue>;

const translations: Record<Locale, Record<string, TranslationSection>> = {
  es: es as Record<string, TranslationSection>,
  en: en as Record<string, TranslationSection>,
};

export const defaultLocale: Locale = 'es';

export const locales: Locale[] = ['es', 'en'];

export const localeNames: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
};

export function getTranslation(locale: Locale, path: string): string {
  const parts = path.split('.');
  let value: unknown = translations[locale];

  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = (value as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }

  return typeof value === 'string' ? value : path;
}

export function t(locale: Locale, path: string): string {
  return getTranslation(locale, path);
}

export { translations };
