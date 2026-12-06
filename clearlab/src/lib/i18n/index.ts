import { useStore } from '../store';
import de from './de';
import en, { type Dict, type Key } from './en';
import es from './es';
import fr from './fr';
import it from './it';
import pl from './pl';
import pt from './pt';
import ru from './ru';
import uk from './uk';
import { LOCALES, type Lang } from './langs';

export type { Key };

export { LANGS, LANGUAGE_LABELS, LANGUAGE_NAMES, LOCALES, deviceLanguage, type Lang } from './langs';

const DICTS: Record<Lang, Dict> = { en, uk, ru, es, de, fr, it, pl, pt };

export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let s = DICTS[lang]?.[key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export type T = (key: Key, vars?: Record<string, string | number>) => string;

/** Translation function bound to the user's chosen language; re-renders when it changes. */
export function useT(): T {
  const lang = useStore((s) => s.language);
  return (key, vars) => translate(lang, key, vars);
}

export function useLocale(): string {
  return LOCALES[useStore((s) => s.language)];
}
