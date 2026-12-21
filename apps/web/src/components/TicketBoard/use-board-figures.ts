import type { Balance, DrawSnapshot, DrawStatus, Ticket, TicketResult } from '@christmas-lottery/lottery-engine';
import { balance, checkTicket, roundCents } from '@christmas-lottery/lottery-engine';
import type { CheckedTicket } from '@/lib/announcements';
import type { HistoryPoint } from '@/lib/draw-history';
import { useDrawHistory } from '@/lib/use-draw-history';

/**
 * What changes only when the draw does: a ticket added or removed mid-draw changes the totals but
 * not this, so the morning's history keeps what the draw paid (spec, edge cases).
 */
function drawRevision(snapshot: DrawSnapshot): string {
  return JSON.stringify([snapshot.status, snapshot.updatedAt, snapshot.slots, snapshot.pedrea.length]);
}

interface BoardFigures {
  /** Every ticket checked against the draw by the engine; undefined until there is a draw. */
  checked: CheckedTicket[] | undefined;
  /** `results[i]` is `tickets[i]`'s; empty until there is a draw. */
  results: TicketResult[];
  /** The draw's status, or not started while none has been read. */
  status: DrawStatus;
  balance: Balance;
  /** The totals over this morning, as this device recorded them. */
  history: readonly HistoryPoint[];
}

/**
 * What the board shows of the tickets against the draw: each one's result, the balance, and the
 * morning's history, which it records while the draw is under way and there is something to total.
 */
export function useBoardFigures(tickets: readonly Ticket[], snapshot: DrawSnapshot | undefined): BoardFigures {
  const checked = snapshot
    ? tickets.map(ticket => ({ id: ticket.id, number: ticket.number, result: checkTicket(ticket, snapshot) }))
    : undefined;
  // Until a draw is read, nothing is known: the balance shows what was played and no loss.
  const results = checked?.map(ticket => ticket.result) ?? [];
  const status = snapshot?.status ?? 'not_started';
  const figures = balance(tickets, results, status);
  const recording = snapshot !== undefined && figures.known && tickets.length > 0;
  const history = useDrawHistory(
    recording
      ? {
          year: snapshot.year,
          revision: drawRevision(snapshot),
          grossCents: roundCents(figures.grossCents),
          netCents: roundCents(figures.netCents)
        }
      : undefined
  );

  return { checked, results, status, balance: figures, history };
}
