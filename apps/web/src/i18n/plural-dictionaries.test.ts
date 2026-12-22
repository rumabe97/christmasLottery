import { describe, expect, it } from 'vitest';
import { ca } from './dictionaries/ca';
import { en } from './dictionaries/en';
import { es } from './dictionaries/es';
import { eu } from './dictionaries/eu';
import { gl } from './dictionaries/gl';
import { plural } from './format';

// US4: one ticket reads in the singular, three in the plural, in every language.
describe('the board count in every language', () => {
  it.each([
    ['es', es, '1 número · 20,00 € gastados', '3 números · 20,00 € gastados'],
    ['en', en, '1 number · 20,00 € spent', '3 numbers · 20,00 € spent'],
    ['ca', ca, '1 número · 20,00 € gastats', '3 números · 20,00 € gastats'],
    ['gl', gl, '1 número · 20,00 € gastados', '3 números · 20,00 € gastados'],
    ['eu', eu, '1 zenbaki · 20,00 € gastatuta', '3 zenbaki · 20,00 € gastatuta']
  ] as const)('%s', (locale, dictionary, one, three) => {
    expect(plural(dictionary.board.count, 1, locale, { total: '20,00 €' })).toBe(one);
    expect(plural(dictionary.board.count, 3, locale, { total: '20,00 €' })).toBe(three);
  });
});
