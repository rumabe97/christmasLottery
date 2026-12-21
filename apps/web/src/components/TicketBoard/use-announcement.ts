import type { DrawSnapshot, Ticket } from '@christmas-lottery/lottery-engine';
import { useState } from 'react';
import { newlyWon, resultKeys, type CheckedTicket, type ResultKeys } from '@/lib/announcements';

interface Seen {
  snapshot: DrawSnapshot | undefined;
  tickets: readonly Ticket[] | undefined;
  keys: ResultKeys | undefined;
  message: string;
}

/**
 * The sentence the live region says: set only when a new snapshot changes what a ticket has won,
 * so a refresh that changes nothing says nothing. Compared on the snapshot and the stored list's
 * identities, which only change when they do; adding a ticket updates what is known, silently.
 */
export function useAnnouncement(
  snapshot: DrawSnapshot | undefined,
  tickets: readonly Ticket[],
  checked: readonly CheckedTicket[] | undefined,
  describe: (won: readonly CheckedTicket[]) => string
): string {
  const [seen, setSeen] = useState<Seen>({ snapshot: undefined, tickets: undefined, keys: undefined, message: '' });

  if (snapshot !== seen.snapshot || tickets !== seen.tickets) {
    const won = snapshot !== seen.snapshot && checked ? newlyWon(seen.keys, checked) : [];
    // Storing what the previous render saw, the way React documents it: no effect, no extra paint.
    setSeen({ snapshot, tickets, keys: checked ? resultKeys(checked) : undefined, message: won.length > 0 ? describe(won) : seen.message });
  }

  return seen.message;
}
