import type { NewTicket } from './ticket';
import type { DrawSnapshot } from './draw';
import { timesCents, type ExactCents } from './money';
import { checkNumber, perDecimoTotal, type PrizeLine } from './check';
import { grossShare } from './share';
import { netShare } from './tax';

/**
 * won: it has a prize · nothing: the draw is over and it has none · pending: no prize yet, and
 * one may still come · unknown: the feed disagrees.
 */
export type TicketState = 'won' | 'nothing' | 'pending' | 'unknown';

export interface TicketResult {
  lines: PrizeLine[];
  perDecimoCents: number;
  grossCents: ExactCents;
  netCents: ExactCents;
  state: TicketState;
}

/** What checking needs of a ticket; `copies` may be missing, meaning one. */
export type TicketToCheck = Pick<NewTicket, 'number' | 'wagerCents'> & { copies?: number | undefined };

function stateOf(number: string, lines: readonly PrizeLine[], snapshot: DrawSnapshot): TicketState {
  // A number the rules cannot reconcile with the feed's total is never shown as certain (decision 0006).
  if (snapshot.unreconciled.includes(number)) return 'unknown';
  if (lines.length > 0) return 'won';
  // Only the feed's finished list can say "nothing": a hand entry never knows the pedrea (spec US3).
  const isOver = snapshot.source === 'feed' && (snapshot.status === 'finished' || snapshot.status === 'final');
  return isOver ? 'nothing' : 'pending';
}

/**
 * A ticket's prize lines per décimo, and the holder's share of them, gross and net of the levy.
 * Every copy is its own slip, so the levy and its exemption are worked out per slip and then
 * multiplied by the copies.
 */
export function checkTicket(ticket: TicketToCheck, snapshot: DrawSnapshot): TicketResult {
  const lines = checkNumber(ticket.number, snapshot);
  const perDecimoCents = perDecimoTotal(lines);
  const copies = ticket.copies ?? 1;
  return {
    lines,
    perDecimoCents,
    grossCents: timesCents(grossShare(perDecimoCents, ticket.wagerCents), copies),
    netCents: timesCents(netShare(perDecimoCents, ticket.wagerCents), copies),
    state: stateOf(ticket.number, lines, snapshot)
  };
}
