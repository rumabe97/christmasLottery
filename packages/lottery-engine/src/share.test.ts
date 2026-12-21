import { describe, expect, it } from 'vitest';
import { grossShare } from './share';
import { roundCents } from './money';

describe('grossShare', () => {
  it('scales a prize per décimo to a 5 € share, one décimo and 60 €', () => {
    expect(roundCents(grossShare(40_000_000, 500))).toBe(10_000_000);
    expect(roundCents(grossShare(40_000_000, 2000))).toBe(40_000_000);
    expect(roundCents(grossShare(40_000_000, 6000))).toBe(120_000_000);
  });

  it('keeps a share that is not whole cents exact', () => {
    expect(grossShare(2_000, 3)).toEqual({ numerator: 3n, denominator: 1n });
    expect(grossShare(10_000, 1)).toEqual({ numerator: 5n, denominator: 1n });
    expect(grossShare(2_000, 1)).toEqual({ numerator: 1n, denominator: 1n });
    expect(grossShare(1_000, 1)).toEqual({ numerator: 1n, denominator: 2n });
  });
});
