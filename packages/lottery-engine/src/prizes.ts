import { z } from 'zod';

/**
 * Every way a number can win, in the order of the official prize programme: the top prizes,
 * the pedrea, then the approximations, hundreds, endings and the refund.
 * Source: SELAE, programme of the Sorteo Extraordinario de Navidad (unchanged since 2011;
 * specs/001-live-checker/research.md § 1).
 */
export const PRIZE_CATEGORIES = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'pedrea',
  'approx_first',
  'approx_second',
  'approx_third',
  'hundred_first',
  'hundred_second',
  'hundred_third',
  'hundred_fourth',
  'ending_first',
  'ending_second',
  'ending_third',
  'refund'
] as const;

export const prizeCategorySchema = z.enum(PRIZE_CATEGORIES);
export type PrizeCategory = z.infer<typeof prizeCategorySchema>;

/**
 * What each category pays per décimo, in cents. Source: SELAE's 2026 programme (research § 1):
 * 1st 400,000 €, 2nd 125,000 €, 3rd 50,000 €, 4th 20,000 €, 5th 6,000 €, pedrea 100 €;
 * approximations 2,000 / 1,250 / 960 €; hundreds, endings 100 €; refund 20 € (the price of
 * the décimo). The derived amounts reproduce the official 2024 and 2025 lists exactly
 * (scripts/evaluate.ts); a change here is re-proved there.
 */
export const PRIZE_PER_DECIMO_CENTS: Readonly<Record<PrizeCategory, number>> = {
  first: 40_000_000,
  second: 12_500_000,
  third: 5_000_000,
  fourth: 2_000_000,
  fifth: 600_000,
  pedrea: 10_000,
  approx_first: 200_000,
  approx_second: 125_000,
  approx_third: 96_000,
  hundred_first: 10_000,
  hundred_second: 10_000,
  hundred_third: 10_000,
  hundred_fourth: 10_000,
  ending_first: 10_000,
  ending_second: 10_000,
  ending_third: 10_000,
  refund: 2_000
};
