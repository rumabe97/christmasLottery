import 'server-only';
import type { Locale } from './locales';
import type { Dictionary } from './dictionaries/es';

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  es: () => import('./dictionaries/es').then(module => module.es),
  en: () => import('./dictionaries/en').then(module => module.en),
  ca: () => import('./dictionaries/ca').then(module => module.ca),
  gl: () => import('./dictionaries/gl').then(module => module.gl),
  eu: () => import('./dictionaries/eu').then(module => module.eu)
};

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}

export type { Dictionary };
