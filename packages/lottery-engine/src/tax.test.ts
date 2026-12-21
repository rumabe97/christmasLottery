import { describe, expect, it } from 'vitest';
import { TAX_EXEMPT_PER_DECIMO_CENTS, netShare } from './tax';
import { roundCents } from './money';

describe('netShare', () => {
  it('takes 20 % of the part above 40,000 € per décimo', () => {
    expect(roundCents(netShare(40_000_000, 2000))).toBe(32_800_000);
  });

  it('prorates the exemption to a 5 € share and to 60 €', () => {
    expect(roundCents(netShare(40_000_000, 500))).toBe(8_200_000);
    expect(roundCents(netShare(40_000_000, 6000))).toBe(98_400_000);
  });

  it('takes nothing at or below 40,000 € per décimo, whatever the wager', () => {
    expect(roundCents(netShare(TAX_EXEMPT_PER_DECIMO_CENTS, 2000))).toBe(4_000_000);
    expect(roundCents(netShare(TAX_EXEMPT_PER_DECIMO_CENTS, 20_000))).toBe(40_000_000);
    expect(roundCents(netShare(2_000_000, 500))).toBe(500_000);
  });

  it('taxes one cent above the boundary by a fifth of a cent, kept exact', () => {
    expect(netShare(TAX_EXEMPT_PER_DECIMO_CENTS + 1, 2000)).toEqual({ numerator: 20_000_004n, denominator: 5n });
  });

  it('is nothing for nothing', () => {
    expect(roundCents(netShare(0, 2000))).toBe(0);
  });
});
