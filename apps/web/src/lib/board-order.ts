import type { DrawStatus, Ticket, TicketResult } from '@christmas-lottery/lottery-engine';
import { roundCents } from '@christmas-lottery/lottery-engine';

/** One ticket as the board shows it: where it is kept, and what the draw says of it. */
export interface BoardEntry {
  ticket: Ticket;
  /** Its place in the stored list, which an undo puts it back to whatever order the board shows. */
  index: number;
  result: TicketResult | undefined;
}

/** Whether the board is ordered by winnings: once the draw has started and its results are read. */
export function ordersByWinnings(results: readonly TicketResult[] | undefined, status: DrawStatus | undefined): boolean {
  return results !== undefined && status !== undefined && status !== 'not_started';
}

/**
 * The board's tickets (spec 002, US4): in the order they were added before the draw, then by what
 * each has won before tax, the most first. Tickets that won the same keep the order they were added in.
 */
export function boardOrder(
  tickets: readonly Ticket[],
  results: readonly TicketResult[] | undefined,
  status: DrawStatus | undefined
): BoardEntry[] {
  const entries = tickets.map((ticket, index) => ({ ticket, index, result: results?.[index] }));
  if (!ordersByWinnings(results, status)) return entries;
  const won = (entry: BoardEntry): number => (entry.result ? roundCents(entry.result.grossCents) : 0);
  return entries.sort((a, b) => won(b) - won(a) || a.index - b.index);
}

/**
 * The entries in the order the board last showed, while that order is held — the keyboard is in
 * the list, and moving the cards under it would lose its place. A ticket the held order does not
 * know goes last, in the order it comes; one no longer there is simply gone.
 */
export function keepOrder(entries: readonly BoardEntry[], held: readonly string[] | undefined): BoardEntry[] {
  if (held === undefined) return [...entries];
  const place = new Map(held.map((id, index) => [id, index]));
  const rank = new Map(entries.map((entry, index) => [entry.ticket.id, place.get(entry.ticket.id) ?? held.length + index]));
  return [...entries].sort((a, b) => (rank.get(a.ticket.id) ?? 0) - (rank.get(b.ticket.id) ?? 0));
}
