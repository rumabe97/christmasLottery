/**
 * An amount in cents kept exact: a share of a décimo is wager / 2000 of its prize, and the
 * withholding takes a fifth of part of it, so the cents are a fraction until they are shown.
 * Rounded once, by roundCents, where the amount is displayed (AGENTS.md: money is integer cents).
 */
export interface ExactCents {
  numerator: bigint;
  denominator: bigint;
}

export const ZERO_CENTS: ExactCents = { numerator: 0n, denominator: 1n };

const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? a : gcd(b, a % b));
const abs = (value: bigint): bigint => (value < 0n ? -value : value);

/** A fraction of cents in lowest terms, with a positive denominator. */
export function exactCents(numerator: bigint, denominator: bigint): ExactCents {
  if (denominator === 0n) throw new RangeError('denominator is zero');
  const sign = denominator < 0n ? -1n : 1n;
  const divisor = gcd(abs(numerator), abs(denominator));
  return { numerator: (sign * numerator) / divisor, denominator: (sign * denominator) / divisor };
}

/** An exact amount repeated `times` times: the same slip played that many times. */
export function timesCents(amount: ExactCents, times: number): ExactCents {
  return exactCents(amount.numerator * BigInt(times), amount.denominator);
}

export function addCents(a: ExactCents, b: ExactCents): ExactCents {
  return exactCents(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator);
}

/**
 * The whole cents shown for an exact amount: half a cent rounds away from zero (12.5 → 13,
 * −12.5 → −13), the rule people expect from a receipt. The only rounding the engine does.
 */
export function roundCents(value: ExactCents): number {
  const magnitude = (2n * abs(value.numerator) + value.denominator) / (2n * value.denominator);
  return Number(value.numerator < 0n ? -magnitude : magnitude);
}
