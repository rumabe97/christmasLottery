import { DECIMO_PRICE_CENTS } from './ticket';
import { exactCents, type ExactCents } from './money';

/**
 * How many décimos a wager is worth: 1 for 20 €, 0.25 for a 5 € share, 3 for 60 €. A prize per
 * décimo times this is what the holder receives — so it is kept exact as a fraction and only
 * rounded once, where the amount is finally shown.
 */
export function shareOfDecimo(wagerCents: number): { numerator: number; denominator: number } {
  return { numerator: wagerCents, denominator: DECIMO_PRICE_CENTS };
}

/** A prize per décimo, scaled to the wager: multiplied before it is divided, never rounded here. */
export function grossShare(perDecimoCents: number, wagerCents: number): ExactCents {
  const share = shareOfDecimo(wagerCents);
  return exactCents(BigInt(perDecimoCents) * BigInt(share.numerator), BigInt(share.denominator));
}
