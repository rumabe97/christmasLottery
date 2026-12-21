import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, LOCALES, isLocale, nativeName, negotiateLocale } from './locales';

describe('negotiateLocale', () => {
  it('falls back to the default without a header or without a supported language', () => {
    expect(negotiateLocale(null)).toBe(DEFAULT_LOCALE);
    expect(negotiateLocale('fr-FR,de;q=0.8')).toBe(DEFAULT_LOCALE);
  });

  it('ignores the region and follows the q-values', () => {
    expect(negotiateLocale('fr;q=0.9,ca-ES;q=0.8,en;q=0.7')).toBe('ca');
    expect(negotiateLocale('en;q=0.5,eu;q=0.9')).toBe('eu');
  });

  it('keeps the header order between equal weights and skips q=0', () => {
    expect(negotiateLocale('gl, en')).toBe('gl');
    expect(negotiateLocale('en;q=0, es')).toBe('es');
  });
});

describe('nativeName', () => {
  it('names every language in itself, capitalised as a menu item', () => {
    expect(LOCALES.map(nativeName)).toEqual(['Español', 'English', 'Català', 'Galego', 'Euskara']);
  });
});

describe('isLocale', () => {
  it('knows the five languages and nothing else', () => {
    expect(['es', 'en', 'ca', 'gl', 'eu'].every(isLocale)).toBe(true);
    expect(isLocale('fr')).toBe(false);
  });
});
