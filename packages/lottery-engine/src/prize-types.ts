import { ZERO_CENTS, addCents, timesCents, type ExactCents } from './money';
import type { PrizeCategory } from './prizes';
import type { TicketResult, TicketToCheck } from './result';
import { grossShare } from './share';

/** The kinds of prize a person reads in a chart, each a group of the programme's categories. */
export const PRIZE_TYPES = ['direct', 'pedrea', 'approximations', 'hundreds', 'endings', 'refund'] as const;
export type PrizeType = (typeof PRIZE_TYPES)[number];

const TYPE_OF: Readonly<Record<PrizeCategory, PrizeType>> = {
  first: 'direct',
  second: 'direct',
  third: 'direct',
  fourth: 'direct',
  fifth: 'direct',
  pedrea: 'pedrea',
  approx_first: 'approximations',
  approx_second: 'approximations',
  approx_third: 'approximations',
  hundred_first: 'hundreds',
  hundred_second: 'hundreds',
  hundred_third: 'hundreds',
  hundred_fourth: 'hundreds',
  ending_first: 'endings',
  ending_second: 'endings',
  ending_third: 'endings',
  refund: 'refund'
};

/**
 * What the holder won from each kind of prize, before tax (spec 002, US3). Each line is scaled to
 * its ticket's wager times its copies, exactly, so the six amounts sum to the gross total to the fraction of a
 * cent. `results[i]` is `tickets[i]`'s result.
 */
export function byPrizeType(tickets: readonly TicketToCheck[], results: readonly TicketResult[]): Record<PrizeType, ExactCents> {
  const sums: Record<PrizeType, ExactCents> = {
    direct: ZERO_CENTS,
    pedrea: ZERO_CENTS,
    approximations: ZERO_CENTS,
    hundreds: ZERO_CENTS,
    endings: ZERO_CENTS,
    refund: ZERO_CENTS
  };
  results.forEach((result, index) => {
    const wagerCents = tickets[index]?.wagerCents ?? 0;
    const copies = tickets[index]?.copies ?? 1;
    for (const line of result.lines) {
      const type = TYPE_OF[line.category];
      sums[type] = addCents(sums[type], timesCents(grossShare(line.perDecimoCents, wagerCents), copies));
    }
  });
  return sums;
}
