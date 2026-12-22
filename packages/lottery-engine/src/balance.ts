import type { DrawStatus } from './draw';
import { exactCents, type ExactCents } from './money';
import type { TicketResult } from './result';
import { spentCents, type NewTicket } from './ticket';
import { totals } from './totals';

export interface Balance {
  /** What every ticket wagered together, in whole cents: the part that plays for a prize. */
  playedCents: number;
  /** What every ticket gave away together: it never wins, and it counts as spent. */
  donatedCents: number;
  /** Played plus donated: what the tickets cost in all. */
  spentCents: number;
  grossCents: ExactCents;
  netCents: ExactCents;
  /** Won before tax minus spent: negative is a loss. */
  grossBalanceCents: ExactCents;
  /** Won after tax minus spent. */
  netBalanceCents: ExactCents;
  /** The share of what was spent that came back before tax: 0.5 is half, 2 is double; 0 with nothing spent. */
  recovered: number;
  /** How many tickets won something. */
  won: number;
  /** False before the draw: nothing is known yet, so there is no loss to show. */
  known: boolean;
  /** True until the list is final: the amounts may still grow. */
  partial: boolean;
}

const minus = (won: ExactCents, cents: number): ExactCents =>
  exactCents(won.numerator - BigInt(cents) * won.denominator, won.denominator);

/**
 * The overall balance of a person's tickets: what they cost against what they won, before and
 * after the withholding (spec 002, US1). `results[i]` is `tickets[i]`'s result.
 */
export function balance(tickets: readonly NewTicket[], results: readonly TicketResult[], status: DrawStatus): Balance {
  const sum = totals(results, status);
  const playedCents = tickets.reduce((total, ticket) => total + ticket.copies * ticket.wagerCents, 0);
  const spent = tickets.reduce((total, ticket) => total + spentCents(ticket), 0);
  return {
    playedCents,
    donatedCents: spent - playedCents,
    spentCents: spent,
    grossCents: sum.grossCents,
    netCents: sum.netCents,
    grossBalanceCents: minus(sum.grossCents, spent),
    netBalanceCents: minus(sum.netCents, spent),
    recovered: spent === 0 ? 0 : Number(sum.grossCents.numerator) / Number(sum.grossCents.denominator) / spent,
    won: sum.won,
    known: status !== 'not_started',
    partial: sum.partial
  };
}
