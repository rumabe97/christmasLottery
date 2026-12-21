import { exactCents, type ExactCents } from './money';
import { shareOfDecimo } from './share';

/**
 * The part of each décimo's prize that is exempt: 40,000 €. Source: Law 35/2006 (IRPF), 33rd
 * additional provision (the special levy on lottery prizes, worded by Law 16/2012), as the Agencia
 * Tributaria applies it; a shared `décimo` prorates the exemption by each holder's share.
 */
export const TAX_EXEMPT_PER_DECIMO_CENTS = 4_000_000;

/** The levy on the part above the exemption: 20 %, i.e. one fifth (same source). */
const TAX_RATE_DENOMINATOR = 5n;

/**
 * What the holder keeps of a prize per décimo, for their wager: gross − 20 % × max(0, gross −
 * 40,000 € × wager / 20 €). The exemption is per décimo, so a share gets its share of it.
 */
export function netShare(perDecimoCents: number, wagerCents: number): ExactCents {
  const share = shareOfDecimo(wagerCents);
  const taxable = BigInt(Math.max(0, perDecimoCents - TAX_EXEMPT_PER_DECIMO_CENTS));
  const keptPerDecimo = BigInt(perDecimoCents) * TAX_RATE_DENOMINATOR - taxable;
  return exactCents(keptPerDecimo * BigInt(share.numerator), BigInt(share.denominator) * TAX_RATE_DENOMINATOR);
}
