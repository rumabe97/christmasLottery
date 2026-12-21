import type { DrawSnapshot, Ticket } from '@christmas-lottery/lottery-engine';
import { useState } from 'react';
import { nextHeard, type CheckedTicket, type Heard } from '@/lib/announcements';

export interface AnnouncementInput {
  snapshot: DrawSnapshot | undefined;
  tickets: readonly Ticket[];
  checked: readonly CheckedTicket[] | undefined;
  describe: (won: readonly CheckedTicket[]) => string;
  /** How many times prizes were saved by hand: a save is news even when there was no check before it. */
  saves: number;
}

/**
 * The sentence the live region says: set only when a new snapshot changes what a ticket has won,
 * so a refresh that changes nothing says nothing. Compared on the snapshot and the stored list's
 * identities, which only change when they do; adding a ticket updates what is known, silently.
 */
export function useAnnouncement({ describe, ...now }: AnnouncementInput): string {
  const [seen, setSeen] = useState<Heard<DrawSnapshot, readonly Ticket[]>>({
    snapshot: undefined,
    tickets: undefined,
    keys: undefined,
    message: '',
    saves: now.saves
  });

  if (now.snapshot !== seen.snapshot || now.tickets !== seen.tickets || now.saves !== seen.saves) {
    // Storing what the previous render saw, the way React documents it: no effect, no extra paint.
    setSeen(nextHeard(seen, now, describe));
  }

  return seen.message;
}
