import { describe, expect, it } from 'vitest';
import { fill, formatDrawDate, formatDrawTime, formatEuros, plural } from './format';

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
    expect(plural(forms, 1500, 'es', { total: '' })).toBe('1500 números · ');
    expect(plural(forms, 1500, 'en', { total: '' })).toBe('1,500 números · ');
  });
});

describe('formatEuros', () => {
  it('writes cents as euros in the reader’s language', () => {
    expect(formatEuros(2000, 'es').replace(/\s/gu, ' ')).toBe('20,00 €');
    expect(formatEuros(2050, 'en')).toBe('€20.50');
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
  });
});
