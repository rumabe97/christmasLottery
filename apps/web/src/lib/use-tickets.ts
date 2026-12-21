'use client';

import type { NewTicket, Ticket } from '@christmas-lottery/lottery-engine';
import { useSyncExternalStore } from 'react';
import { STORAGE_KEY, parseTickets, serializeTickets } from './ticket-storage';

const EMPTY: readonly Ticket[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; tickets: readonly Ticket[] } = { raw: null, tickets: EMPTY };

// The same parsed list is returned while the stored string is unchanged: React compares
// snapshots by identity, and a fresh array each time would re-render forever.
function snapshot(): readonly Ticket[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cache.raw) cache = { raw, tickets: parseTickets(raw) };
  return cache.tickets;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab changing the list is a change here too.
  const onStorage = (event: StorageEvent): void => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function save(tickets: readonly Ticket[]): void {
  window.localStorage.setItem(STORAGE_KEY, serializeTickets(tickets));
  for (const listener of listeners) listener();
}

/** The tickets kept on this device; empty on the server and in the first paint. */
export function useTickets(): {
  tickets: readonly Ticket[];
  add: (ticket: NewTicket) => void;
  remove: (id: string) => void;
  /** Puts a removed ticket back where it was. */
  restore: (ticket: Ticket, index: number) => void;
} {
  const tickets = useSyncExternalStore(subscribe, snapshot, () => EMPTY);

  return {
    tickets,
    add: ticket => {
      save([...snapshot(), { ...ticket, id: crypto.randomUUID() }]);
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
