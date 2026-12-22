import { PRIZE_PER_DECIMO_CENTS } from './prizes';
import { checkNumber, type PrizeLine } from './check';
import type { DrawSlots } from './slots';

export interface Reconciliation {
  /** Numbers whose official total holds one pedrea prize on top of what the rules derive. */
  pedrea: string[];
  /** Numbers whose official total the rules cannot explain. */
  unreconciled: string[];
}

/** Every total a subset of the lines can make: the feed adds a drawn prize's derived lines late. */
function subsetTotals(lines: readonly PrizeLine[]): Set<number> {
  let totals = new Set([0]);
  for (const line of lines) totals = new Set([...totals, ...[...totals].map(total => total + line.perDecimoCents)]);
  return totals;
}

/**
 * Decision 0006: every category is derived from the 13 top prizes; the feed's per-number totals
 * only reveal the pedrea and cross-check the rest. The feed's list lags its summary: on 2026-12-22
 * the 1st prize was in the summary while the list still lacked its refund, endings and hundreds
 * on about a hundred numbers, and the whole answer was refused. So a total that some of the
 * derived lines make is explained (the list has not caught up), one that some of them plus one
 * pedrea prize make is a pedrea number, and only any other total is unreconciled. A total both
 * readings explain is read without the pedrea: the list catches up within minutes and then tells.
 * Only the numbers the list holds are compared: a number the rules make a winner but the list
 * leaves out keeps the engine's amount.
 */
export function reconcile(officialPerDecimo: ReadonlyMap<string, number>, slots: DrawSlots): Reconciliation {
  const pedrea: string[] = [];
  const unreconciled: string[] = [];
  for (const [number, official] of officialPerDecimo) {
    const totals = subsetTotals(checkNumber(number, { slots, pedrea: [] }));
    if (totals.has(official)) continue;
    if (totals.has(official - PRIZE_PER_DECIMO_CENTS.pedrea)) pedrea.push(number);
    else unreconciled.push(number);
  }
  return { pedrea: pedrea.sort(), unreconciled: unreconciled.sort() };
}
