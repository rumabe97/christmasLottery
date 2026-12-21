import { describe, expect, it } from 'vitest';
import { PRIZE_CATEGORIES, PRIZE_PER_DECIMO_CENTS, prizeCategorySchema } from './prizes';

describe('the prize programme', () => {
  it('pays every category a positive whole number of cents', () => {
    for (const category of PRIZE_CATEGORIES)
      expect(Number.isSafeInteger(PRIZE_PER_DECIMO_CENTS[category]) && PRIZE_PER_DECIMO_CENTS[category] > 0).toBe(true);
  });

  it('holds the 2026 amounts per décimo', () => {
    expect(PRIZE_PER_DECIMO_CENTS).toMatchObject({
      first: 40_000_000,
      second: 12_500_000,
      third: 5_000_000,
      fourth: 2_000_000,
      fifth: 600_000,
      pedrea: 10_000,
      refund: 2_000
    });
  });

  it('knows only its own categories', () => {
    expect(prizeCategorySchema.safeParse('hundred_fifth').success).toBe(false);
  });
});
