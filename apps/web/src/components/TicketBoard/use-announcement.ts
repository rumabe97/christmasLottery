import type { DrawSnapshot, Ticket } from '@christmas-lottery/lottery-engine';
import { useState } from 'react';
import { newlyWon, resultKeys, type CheckedTicket, type ResultKeys } from '@/lib/announcements';

interface Seen {
  snapshot: DrawSnapshot | undefined;
  tickets: readonly Ticket[] | undefined;
  keys: ResultKeys | undefined;
  message: string;
  saves: number;
}

export interface AnnouncementInput {
  snapshot: DrawSnapshot | undefined;
  tickets: readonly Ticket[];
  checked: readonly CheckedTicket[] | undefined;
  describe: (won: readonly CheckedTicket[]) => string;
  /** How many times prizes were saved by hand: a save is news even when there was no check before it. */
  saves: number;
}

function unknownKeys(tickets: readonly Ticket[]): ResultKeys {
  return new Map(tickets.map(ticket => [ticket.id, 'unknown:0']));
}

/** What the live region holds after this render: the wins this change brought, else what it held. */
function next(seen: Seen, { snapshot, tickets, checked, describe, saves }: AnnouncementInput): Seen {
  // With the feed down there was no check before a save: every ticket was still unknown.
  const before = seen.keys ?? (saves !== seen.saves ? unknownKeys(tickets) : undefined);
  const won = snapshot !== seen.snapshot && checked ? newlyWon(before, checked) : [];
  return {
    snapshot,
    tickets,
    keys: checked ? resultKeys(checked) : undefined,
    message: won.length > 0 ? describe(won) : seen.message,
    saves
  };
}

/**
 * The sentence the live region says: set only when a new snapshot changes what a ticket has won,
 * so a refresh that changes nothing says nothing. Compared on the snapshot and the stored list's
 * identities, which only change when they do; adding a ticket updates what is known, silently.
 */
export function useAnnouncement(input: AnnouncementInput): string {
  const [seen, setSeen] = useState<Seen>({ snapshot: undefined, tickets: undefined, keys: undefined, message: '', saves: input.saves });

  if (input.snapshot !== seen.snapshot || input.tickets !== seen.tickets || input.saves !== seen.saves) {
    // Storing what the previous render saw, the way React documents it: no effect, no extra paint.
    setSeen(next(seen, input));
  }

  return seen.message;
}
