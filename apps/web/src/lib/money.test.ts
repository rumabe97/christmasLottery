import { describe, expect, it } from 'vitest';
import { formatEuroInput, parseEuroInput } from './money';

describe('parseEuroInput', () => {
  it.each([
    ['20', 2000],
    ['20,5', 2050],
    ['20.50', 2050],
    [' 5 € ', 500],
    ['1.000,00', 100000],
    ['1000', 100000]
  ])('reads %j as %i cents', (input, cents) => {
    expect(parseEuroInput(input)).toBe(cents);
  });

  it.each(['', 'abc', '20,5555', '-20', '20,'])('refuses %j', input => {
    expect(parseEuroInput(input)).toBeUndefined();
  });
});

describe('formatEuroInput', () => {
  it.each([
    [400, 'es', '4'],
    [450, 'es', '4,50'],
    [450, 'en', '4.50'],
    [100000, 'eu', '1000']
  ])('writes %i cents in %s as %j, which reads back the same', (cents, locale, typed) => {
    expect(formatEuroInput(cents, locale)).toBe(typed);
    expect(parseEuroInput(typed)).toBe(cents);
  });
});
