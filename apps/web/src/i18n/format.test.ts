import { describe, expect, it } from 'vitest';
import { LOCALES } from './locales';
import {
  fill,
  formatCount,
  formatDrawClock,
  formatDrawDate,
  formatDrawTime,
  formatEuros,
  formatPercent,
  formatSignedEuros,
  plural
} from './format';

describe('fill', () => {
  it('replaces every known placeholder and leaves an unknown one visible', () => {
    expect(fill('{count} números · {total}', { count: 3, total: '60 €' })).toBe('3 números · 60 €');
    expect(fill('Quitar {number}', {})).toBe('Quitar {number}');
  });
});

describe('plural', () => {
  const forms = { one: '{count} número · {total}', other: '{count} números · {total}' };

  it('picks the form the language uses for the count', () => {
    expect(plural(forms, 1, 'es', { total: '20 €' })).toBe('1 número · 20 €');
    expect(plural(forms, 0, 'es', { total: '0 €' })).toBe('0 números · 0 €');
    expect(plural(forms, 2, 'eu', { total: '40 €' })).toBe('2 números · 40 €');
  });

  it('writes the count as the language writes numbers', () => {
    expect(plural(forms, 1500, 'es', { total: '' })).toBe('1.500 números · ');
    expect(plural(forms, 1500, 'en', { total: '' })).toBe('1,500 números · ');
  });
});

describe('formatEuros', () => {
  it('writes cents as euros in the reader’s language', () => {
    expect(formatEuros(2000, 'es').replace(/\s/gu, ' ')).toBe('20,00 €');
    expect(formatEuros(2050, 'en')).toBe('€20.50');
  });

  // Node's CLDR and a browser's disagree on four digits in some languages; React then fails to
  // hydrate the prerendered text. Grouping always, every language writes 6.000 the same way.
  it.each(LOCALES.filter(locale => locale !== 'en'))('groups four-digit amounts in %s', locale => {
    expect(formatEuros(600_000, locale).replace(/\s/gu, ' ')).toBe('6.000,00 €');
  });
});

describe('formatCount', () => {
  it.each([
    ['es', '1.794'],
    ['gl', '1.794'],
    ['eu', '1.794'],
    ['ca', '1.794'],
    ['en', '1,794']
  ] as const)('groups a four-digit count in %s', (locale, written) => {
    expect(formatCount(1794, locale)).toBe(written);
  });
});

describe('formatSignedEuros', () => {
  const plain = (text: string) => text.replace(/\s/gu, ' ');

  it('marks a gain and a loss with their sign, and zero with none', () => {
    expect(plain(formatSignedEuros(39_998_000, 'es'))).toBe('+399.980,00 €');
    expect(plain(formatSignedEuros(-2000, 'es'))).toBe('-20,00 €');
    expect(plain(formatSignedEuros(0, 'es'))).toBe('0,00 €');
    expect(formatSignedEuros(-2000, 'en')).toBe('-€20.00');
  });
});

describe('formatPercent', () => {
  it('writes a share as the language writes a percentage', () => {
    expect(formatPercent(0.5, 'es').replace(/\s/gu, ' ')).toBe('50 %');
    expect(formatPercent(0.125, 'en')).toBe('12.5%');
    expect(formatPercent(0, 'en')).toBe('0%');
  });
});

describe('formatDrawDate and formatDrawTime', () => {
  const start = '2026-12-22T09:00:00+01:00';

  it('give the draw’s date and time in Madrid, whatever the reader’s zone', () => {
    expect(formatDrawDate(start, 'es')).toBe('22 de diciembre');
    expect(formatDrawDate(start, 'en')).toBe('December 22');
    expect(formatDrawDate(start, 'eu')).toBe('abenduaren 22a');
    expect(formatDrawTime(start, 'es')).toBe('09:00');
    expect(formatDrawTime('2026-12-22T10:18:00Z', 'es')).toBe('11:18');
    expect(formatDrawClock('2026-12-22T10:18:05Z', 'es')).toBe('11:18:05');
  });
});
