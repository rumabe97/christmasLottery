import { copiesSchema, spentCents } from '@christmas-lottery/lottery-engine';
import { fill, formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';

/** What a décimo prints for a slip held more than once: how many times, and what they cost in all. */
export interface CopiesFacts {
  times: string;
  total: string;
}

/** A slip as far as it can be read: the add form's preview may not yet have an amount. */
interface Slips {
  copies: number;
  wagerCents: number | undefined;
  donationCents: number;
}

/**
 * The ×N and total a board card and the add form's preview both show, so they never differ.
 * Nothing for a single slip, nor for a count the engine refuses (the preview while it is typed);
 * the total is a dash while the amount does not read.
 */
export function copiesFacts({ copies, wagerCents, donationCents }: Slips, copiesValue: string, locale: Locale): CopiesFacts | undefined {
  if (copies <= 1 || !copiesSchema.safeParse(copies).success) return undefined;
  return {
    times: fill(copiesValue, { count: copies }),
    total: wagerCents === undefined ? '—' : formatEuros(spentCents({ copies, wagerCents, donationCents }), locale)
  };
}
