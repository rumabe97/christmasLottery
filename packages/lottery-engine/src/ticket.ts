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

/**
 * What was given away with a ticket, in whole cents: it counts in what was spent and never in
 * a prize. Zero is allowed, and it is what a ticket stored before donations existed means.
 */
export const donationCentsSchema = z.int().nonnegative().max(MAX_WAGER_CENTS);

/** How many times the same ticket was played: each copy is its own slip with the same wager and donation. */
export const copiesSchema = z.int().min(1).max(100);

export const newTicketSchema = z.object({
  number: ticketNumberSchema,
  wagerCents: wagerCentsSchema,
  donationCents: donationCentsSchema.default(0),
  copies: copiesSchema.default(1)
});

export const ticketSchema = newTicketSchema.extend({
  id: z.string().min(1)
});

export type NewTicket = z.infer<typeof newTicketSchema>;
/** What a form or a stored ticket may hold: the donation and the copies can be missing. */
export type NewTicketInput = z.input<typeof newTicketSchema>;
export type Ticket = z.infer<typeof ticketSchema>;

/** What a ticket cost in all: every copy's wager plus its donation. The one place for that sum. */
export function spentCents(ticket: Pick<Ticket, 'wagerCents' | 'donationCents' | 'copies'>): number {
  return ticket.copies * (ticket.wagerCents + ticket.donationCents);
}
