'use client';

import type { NewTicket, Ticket } from '@christmas-lottery/lottery-engine';
import { useSyncExternalStore } from 'react';
import { storageSubscription } from './storage-subscription';
import type { TicketChanges } from './ticket-input';
import { STORAGE_KEY, parseTickets, serializeTickets, updateTicket } from './ticket-storage';

const EMPTY: readonly Ticket[] = [];
const store = storageSubscription(STORAGE_KEY);
let cache: { raw: string | null; tickets: readonly Ticket[] } = { raw: null, tickets: EMPTY };

// The same parsed list is returned while the stored string is unchanged: React compares
// snapshots by identity, and a fresh array each time would re-render forever.
function snapshot(): readonly Ticket[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cache.raw) cache = { raw, tickets: parseTickets(raw) };
  return cache.tickets;
}

function save(tickets: readonly Ticket[]): void {
  window.localStorage.setItem(STORAGE_KEY, serializeTickets(tickets));
  store.notify();
}

/** The tickets kept on this device; empty on the server and in the first paint. */
export function useTickets(): {
  tickets: readonly Ticket[];
  add: (ticket: NewTicket) => void;
  remove: (id: string) => void;
  /** Changes one ticket's amounts and slips in place, as the engine allows: false when nothing changed. */
  update: (id: string, changes: TicketChanges) => boolean;
  /** Puts a removed ticket back where it was. */
  restore: (ticket: Ticket, index: number) => void;
} {
  const tickets = useSyncExternalStore(store.subscribe, snapshot, () => EMPTY);

  return {
    tickets,
    add: ticket => {
      save([...snapshot(), { ...ticket, id: crypto.randomUUID() }]);
    },
    update: (id, changes) => {
      const current = snapshot();
      const next = updateTicket(current, id, changes);
      // The same list back means the engine refused it or the ticket is gone (another tab).
      if (next === current) return false;
      save(next);
      return true;
    },
    remove: id => {
      save(snapshot().filter(ticket => ticket.id !== id));
    },
    restore: (ticket, index) => {
      const current = snapshot().filter(kept => kept.id !== ticket.id);
      save([...current.slice(0, index), ticket, ...current.slice(index)]);
    }
  };
}
