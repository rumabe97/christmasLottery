import { describe, expect, it } from 'vitest';
import { ZERO_CENTS, addCents, exactCents, roundCents, timesCents } from './money';

describe('timesCents', () => {
  it('repeats an exact amount, fraction kept', () => {
    expect(timesCents(exactCents(25n, 2n), 4)).toEqual(exactCents(50n, 1n));
  });
});

describe('exact cents', () => {
  it('keeps fractions in lowest terms with a positive denominator', () => {
    expect(exactCents(500n, 2000n)).toEqual({ numerator: 1n, denominator: 4n });
    expect(exactCents(3n, -6n)).toEqual({ numerator: -1n, denominator: 2n });
    expect(exactCents(0n, 7n)).toEqual(ZERO_CENTS);
  });

  it('refuses a zero denominator', () => {
    expect(() => exactCents(1n, 0n)).toThrow(RangeError);
  });

  it('adds without losing anything', () => {
    expect(addCents(exactCents(1n, 4n), exactCents(1n, 6n))).toEqual({ numerator: 5n, denominator: 12n });
  });

  it('rounds half a cent away from zero, once', () => {
    expect(roundCents(exactCents(25n, 2n))).toBe(13);
    expect(roundCents(exactCents(-25n, 2n))).toBe(-13);
    expect(roundCents(exactCents(49n, 4n))).toBe(12);
    expect(roundCents(exactCents(51n, 4n))).toBe(13);
    expect(roundCents(exactCents(1200n, 1n))).toBe(1200);
  });
});
