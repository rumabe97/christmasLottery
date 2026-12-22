import { PRIZE_TYPES, byPrizeType, roundCents, spentCents } from '@christmas-lottery/lottery-engine';
import type { PrizeCategory, PrizeType, Ticket, TicketResult } from '@christmas-lottery/lottery-engine';

/**
 * What the charts draw, from the engine's figures (spec 002, US3). Pure: every amount is the
 * engine's, rounded once here to the cents a person reads, so a bar and the balance agree.
 */

/** One ticket in the per-ticket chart: what it cost against what it won. */
export interface TicketRow {
  id: string;
  number: string;
  /** What it cost: its wager and any donation, which wins nothing. */
  spentCents: number;
  grossCents: number;
  netCents: number;
  /** Won before tax minus spent: negative is a loss. */
  balanceCents: number;
  /** The prizes it won, by name, for its detail. */
  categories: readonly PrizeCategory[];
}

/** One kind of prize: what came from it, and its share of everything won. */
export interface TypeRow {
  type: PrizeType;
  cents: number;
  /** 0…1 of the gross total; 0 when nothing was won. */
  share: number;
}

/** Every ticket with a result, best to worst: the largest balance first, then by number. */
export function ticketRows(tickets: readonly Ticket[], results: readonly TicketResult[]): TicketRow[] {
  return tickets
    .flatMap((ticket, index) => {
      const result = results[index];
      if (!result) return [];
      const grossCents = roundCents(result.grossCents);
      const spent = spentCents(ticket);
      return [
        {
          id: ticket.id,
          number: ticket.number,
          spentCents: spent,
          grossCents,
          netCents: roundCents(result.netCents),
          balanceCents: grossCents - spent,
          categories: result.lines.map(line => line.category)
        }
      ];
    })
    .sort((a, b) => b.balanceCents - a.balanceCents || a.number.localeCompare(b.number));
}

/** The six kinds of prize, the largest first; a tie keeps the programme's order. */
export function typeRows(tickets: readonly Ticket[], results: readonly TicketResult[]): TypeRow[] {
  const sums = byPrizeType(tickets, results);
  const rows = PRIZE_TYPES.map(type => ({ type, cents: roundCents(sums[type]) }));
  const total = rows.reduce((sum, row) => sum + row.cents, 0);
  return rows.map(row => ({ ...row, share: total === 0 ? 0 : row.cents / total })).sort((a, b) => b.cents - a.cents);
}

/** A mark too small to see still shows a sliver, so a 20 € bar beside a 400,000 € one is not lost. */
export const MIN_SHARE = 0.01;

/** How much of a mark's full length a value fills: 0…1, nothing when there is no scale. */
export function fraction(value: number, max: number): number {
  return max <= 0 ? 0 : Math.min(Math.max(value / max, 0), 1);
}
