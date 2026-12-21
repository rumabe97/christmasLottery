import { ticketSchema } from '@christmas-lottery/lottery-engine';
import type { Ticket } from '@christmas-lottery/lottery-engine';
import { z } from 'zod';

/** Where the tickets live on this device. The version moves when the stored shape changes. */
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
