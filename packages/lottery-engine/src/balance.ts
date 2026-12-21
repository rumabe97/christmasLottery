import type { DrawStatus } from './draw';
import { exactCents, type ExactCents } from './money';
import type { TicketResult } from './result';
import type { NewTicket } from './ticket';
import { totals } from './totals';

export interface Balance {
  /** What every ticket cost together, in whole cents. */
  playedCents: number;
  grossCents: ExactCents;
  netCents: ExactCents;
  /** Won before tax minus played: negative is a loss. */
  grossBalanceCents: ExactCents;
  /** Won after tax minus played. */
  netBalanceCents: ExactCents;
  /** The share of what was played that came back before tax: 0.5 is half, 2 is double; 0 with nothing played. */
  recovered: number;
  /** How many tickets won something. */
  won: number;
  /** False before the draw: nothing is known yet, so there is no loss to show. */
  known: boolean;
  /** True until the list is final: the amounts may still grow. */
  partial: boolean;
}

const minus = (won: ExactCents, playedCents: number): ExactCents =>
  exactCents(won.numerator - BigInt(playedCents) * won.denominator, won.denominator);

/**
 * The overall balance of a person's tickets: what they cost against what they won, before and
 * after the withholding (spec 002, US1). `results[i]` is `tickets[i]`'s result.
 */
export function balance(tickets: readonly NewTicket[], results: readonly TicketResult[], status: DrawStatus): Balance {
  const sum = totals(results, status);
  const playedCents = tickets.reduce((total, ticket) => total + ticket.wagerCents, 0);
  return {
    playedCents,
    grossCents: sum.grossCents,
    netCents: sum.netCents,
    grossBalanceCents: minus(sum.grossCents, playedCents),
    netBalanceCents: minus(sum.netCents, playedCents),
    recovered: playedCents === 0 ? 0 : Number(sum.grossCents.numerator) / Number(sum.grossCents.denominator) / playedCents,
    won: sum.won,
    known: status !== 'not_started',
    partial: sum.partial
  };
}
