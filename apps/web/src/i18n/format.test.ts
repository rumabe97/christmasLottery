import { describe, expect, it } from 'vitest';
import { fill, formatEuros } from './format';

describe('fill', () => {
  it('replaces every known placeholder and leaves an unknown one visible', () => {
    expect(fill('{count} números · {total}', { count: 3, total: '60 €' })).toBe('3 números · 60 €');
    expect(fill('Quitar {number}', {})).toBe('Quitar {number}');
  });
});

describe('formatEuros', () => {
  it('writes cents as euros in the reader’s language', () => {
    expect(formatEuros(2000, 'es').replace(/\s/gu, ' ')).toBe('20,00 €');
    expect(formatEuros(2050, 'en')).toBe('€20.50');
  });
});
