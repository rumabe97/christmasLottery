import type { TicketResult } from '@christmas-lottery/lottery-engine';

/** A ticket as the board checks it: its id, its number and what the engine found. */
export interface CheckedTicket {
  id: string;
  number: string;
  result: TicketResult;
}

/** What a ticket's result is, as one comparable string: its state and its amount per décimo. */
export type ResultKeys = ReadonlyMap<string, string>;

const keyFor = (state: TicketResult['state'], perDecimoCents: number): string => `${state}:${String(perDecimoCents)}`;
const keyOf = (result: TicketResult): string => keyFor(result.state, result.perDecimoCents);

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

/** What the live region holds after a render, and what that render saw. */
export interface Heard<S, T> {
  snapshot: S | undefined;
  tickets: T | undefined;
  keys: ResultKeys | undefined;
  message: string;
  saves: number;
}

/** Every ticket as still unknown: the baseline when prizes are saved by hand with no check before. */
function unknownKeys(tickets: readonly { id: string }[]): ResultKeys {
  return new Map(tickets.map(ticket => [ticket.id, keyFor('unknown', 0)]));
}

/**
 * The next state of the live region: the wins this change brought; else what it held, while there
 * is still a check to stand behind it — with no check (a hand entry cleared) it says nothing.
 */
export function nextHeard<S, T extends readonly { id: string }[]>(
  seen: Heard<S, T>,
  now: { snapshot: S | undefined; tickets: T; checked: readonly CheckedTicket[] | undefined; saves: number },
  describe: (won: readonly CheckedTicket[]) => string
): Heard<S, T> {
  // With the feed down there was no check before a save: every ticket was still unknown.
  const before = seen.keys ?? (now.saves !== seen.saves ? unknownKeys(now.tickets) : undefined);
  const won = now.snapshot !== seen.snapshot && now.checked ? newlyWon(before, now.checked) : [];
  const kept = now.checked ? seen.message : '';
  return {
    snapshot: now.snapshot,
    tickets: now.tickets,
    keys: now.checked ? resultKeys(now.checked) : undefined,
    message: won.length > 0 ? describe(won) : kept,
    saves: now.saves
  };
}
