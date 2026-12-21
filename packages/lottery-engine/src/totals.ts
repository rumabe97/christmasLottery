import type { DrawStatus } from './draw';
import { ZERO_CENTS, addCents, type ExactCents } from './money';
import type { TicketResult } from './result';

export interface Totals {
  grossCents: ExactCents;
  netCents: ExactCents;
  /** How many tickets won something. */
  won: number;
  /** True until the list is final: the amounts may still grow. */
  partial: boolean;
}

/** The sums over every ticket, kept exact like each ticket's own amounts. */
export function totals(results: readonly TicketResult[], status: DrawStatus): Totals {
  return {
    grossCents: results.reduce((sum, result) => addCents(sum, result.grossCents), ZERO_CENTS),
    netCents: results.reduce((sum, result) => addCents(sum, result.netCents), ZERO_CENTS),
    won: results.filter(result => result.state === 'won').length,
    partial: status !== 'final'
  };
}
