import { PRIZE_PER_DECIMO_CENTS } from './prizes';
import { checkNumber, perDecimoTotal } from './check';
import type { DrawSlots } from './slots';

export interface Reconciliation {
  /** Numbers whose official total exceeds the derived one by exactly one pedrea prize. */
  pedrea: string[];
  /** Numbers whose official total the rules cannot explain. */
  unreconciled: string[];
}

/**
 * Decision 0006: every category is derived from the 13 top prizes; the feed's per-number totals
 * only reveal the pedrea (a residual of exactly one pedrea prize) and cross-check the rest (any
 * other residual marks that number unreconciled). Only the numbers the list holds are compared:
 * a number the rules make a winner but the list leaves out keeps the engine's amount.
 */
export function reconcile(officialPerDecimo: ReadonlyMap<string, number>, slots: DrawSlots): Reconciliation {
  const pedrea: string[] = [];
  const unreconciled: string[] = [];
  for (const [number, official] of officialPerDecimo) {
    const residual = official - perDecimoTotal(checkNumber(number, { slots, pedrea: [] }));
    if (residual === PRIZE_PER_DECIMO_CENTS.pedrea) pedrea.push(number);
    else if (residual !== 0) unreconciled.push(number);
  }
  return { pedrea: pedrea.sort(), unreconciled: unreconciled.sort() };
}
