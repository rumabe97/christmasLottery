import { z } from 'zod';

/** What one décimo of the Christmas draw costs, in euro cents. Every prize is quoted per décimo. */
export const DECIMO_PRICE_CENTS = 2000;

/**
 * The most a single number may carry here: 500 décimos. Not a rule of the draw — a guard
 * against a mistyped amount (an extra zero) silently multiplying every prize shown.
 */
export const MAX_WAGER_CENTS = 500 * DECIMO_PRICE_CENTS;

/** A drawn or played number: always five digits, leading zeros kept (00000–99999). */
export const ticketNumberSchema = z.string().regex(/^\d{5}$/u);

/** What was wagered on a number, in whole cents: a share of a décimo, one, or several. */
export const wagerCentsSchema = z.int().positive().max(MAX_WAGER_CENTS);

export const newTicketSchema = z.object({
  number: ticketNumberSchema,
  wagerCents: wagerCentsSchema
});

export const ticketSchema = newTicketSchema.extend({
  id: z.string().min(1)
});

export type NewTicket = z.infer<typeof newTicketSchema>;
export type Ticket = z.infer<typeof ticketSchema>;
