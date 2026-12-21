/** The languages people read the product in. The first is the default. */
export const LOCALES = ['es', 'en', 'ca', 'gl', 'eu'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'es';

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** A language's name in that language, as a person looking for it reads it: "Español", "Euskara". */
export function nativeName(locale: Locale): string {
  const name = new Intl.DisplayNames([locale], { type: 'language' }).of(locale) ?? locale;
  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
}

/**
 * The supported language an Accept-Language header prefers most, by its q-values; the default
 * when it names none of them. Regions are ignored: "ca-ES" is Catalan.
 */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;

  const ranked = acceptLanguage
    .split(',')
    .map((part, index) => {
      const [tag = '', ...params] = part.trim().split(';');
      const q = params.map(param => /^\s*q=([\d.]+)\s*$/u.exec(param)?.[1]).find(Boolean);
      return { index, language: tag.toLowerCase().split('-')[0] ?? '', weight: q === undefined ? 1 : Number(q) };
    })
    .filter(entry => entry.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);

  return ranked.map(entry => entry.language).find(isLocale) ?? DEFAULT_LOCALE;
}
