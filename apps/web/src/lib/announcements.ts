import type { TicketResult } from '@christmas-lottery/lottery-engine';

/** A ticket as the board checks it: its id, its number and what the engine found. */
export interface CheckedTicket {
  id: string;
  number: string;
  result: TicketResult;
}

/** What a ticket's result is, as one comparable string: its state and its amount per décimo. */
export type ResultKeys = ReadonlyMap<string, string>;

const keyOf = (result: TicketResult): string => `${result.state}:${String(result.perDecimoCents)}`;

export function resultKeys(checked: readonly CheckedTicket[]): ResultKeys {
  return new Map(checked.map(ticket => [ticket.id, keyOf(ticket.result)]));
}

/**
 * The tickets that have just won, or won more, since the previous check — what a screen reader
 * is told. Nothing is announced on the first check (the page already shows it), for a ticket
 * added since, or for a result that did not change on a refresh.
 */
export function newlyWon(previous: ResultKeys | undefined, checked: readonly CheckedTicket[]): CheckedTicket[] {
  if (previous === undefined) return [];
  return checked.filter(ticket => {
    const before = previous.get(ticket.id);
    return ticket.result.state === 'won' && before !== undefined && before !== keyOf(ticket.result);
  });
}
