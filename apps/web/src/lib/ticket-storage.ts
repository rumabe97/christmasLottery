import { ticketSchema } from '@christmas-lottery/lottery-engine';
import type { Ticket } from '@christmas-lottery/lottery-engine';
import type { TicketChanges } from './ticket-input';
import { z } from 'zod';

/**
 * Where the tickets live on this device. The version moves only when an older shape can no longer
 * be read; a field added later carries a default in the engine's schema instead (a donation of 0,
 * one copy), so tickets stored before it read as they always meant.
 */
export const STORAGE_KEY = 'christmas-lottery:tickets:v1';

const storedSchema = z.array(ticketSchema);

/**
 * The tickets a stored value holds. Whatever a person or an older version left there is
 * validated, never trusted: an unreadable value is an empty list, not a broken screen.
 */
export function parseTickets(raw: string | null): readonly Ticket[] {
  if (raw === null) return [];

  try {
    const parsed = storedSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function serializeTickets(tickets: readonly Ticket[]): string {
  return JSON.stringify(tickets);
}

/**
 * The list with one ticket's amounts changed in place: same id, same position. A change the
 * engine refuses, or an id no longer there (removed in another tab), leaves the list as it was.
 */
export function updateTicket(tickets: readonly Ticket[], id: string, changes: TicketChanges): readonly Ticket[] {
  const index = tickets.findIndex(ticket => ticket.id === id);
  const current = tickets[index];
  if (current === undefined) return tickets;
  const parsed = ticketSchema.safeParse({ ...current, ...changes });
  if (!parsed.success) return tickets;
  return tickets.with(index, parsed.data);
}
