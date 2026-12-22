import type { NewTicket, Ticket } from '@christmas-lottery/lottery-engine';
import { newTicketSchema } from '@christmas-lottery/lottery-engine';
import { z } from 'zod';
import { parseEuroInput } from './money';

// What a person typed into the add form or a ticket's edit, read by the engine's own rules: the
// ticket, or the fields it gets wrong. Pure, so both forms say the same thing.

/** A field of the add form or of a ticket's edit. */
export type TicketField = 'number' | 'wager' | 'donation' | 'copies';

/** The fields in the order they are shown: the first wrong one takes the focus. */
const ORDER: readonly TicketField[] = ['number', 'wager', 'donation', 'copies'];

/** The engine's name for what each field holds. */
const KEY_OF: Record<TicketField, keyof NewTicket> = {
  number: 'number',
  wager: 'wagerCents',
  donation: 'donationCents',
  copies: 'copies'
};

/** What an edit may change on a stored ticket: never its number or its id. */
export type TicketChanges = Pick<Ticket, 'wagerCents' | 'donationCents' | 'copies'>;

const changesSchema = newTicketSchema.pick({ wagerCents: true, donationCents: true, copies: true });

/**
 * The donation in cents: an empty field is none. What does not read as an amount is NaN, so the
 * engine refuses it instead of its default turning a typo into 0.
 */
export function donationCentsOf(typed: string): number {
  return typed.trim() === '' ? 0 : (parseEuroInput(typed) ?? Number.NaN);
}

/** How many identical slips: whole digits only, anything else NaN for the engine to refuse. */
export function copiesOf(typed: string): number {
  const trimmed = typed.trim();
  return /^\d+$/u.test(trimmed) ? Number(trimmed) : Number.NaN;
}

/** The fields the engine refused, from its errors by key. */
function fieldsOf(error: z.ZodError): Set<TicketField> {
  const { fieldErrors } = z.flattenError(error);
  const refused: Partial<Record<string, unknown>> = fieldErrors;
  return new Set(ORDER.filter(field => refused[KEY_OF[field]] !== undefined));
}

/** A new ticket from the add form: its number, what it plays, any donation and how many slips. */
export function readNewTicket(
  number: string,
  wager: string,
  donation: string,
  copies: string
): { ticket?: NewTicket; errors: Set<TicketField> } {
  const parsed = newTicketSchema.safeParse({
    number,
    wagerCents: parseEuroInput(wager),
    donationCents: donationCentsOf(donation),
    copies: copiesOf(copies)
  });
  return parsed.success ? { ticket: parsed.data, errors: new Set() } : { errors: fieldsOf(parsed.error) };
}

/** A stored ticket's new amounts from its edit: what each slip plays, its donation, how many slips. */
export function readChanges(wager: string, donation: string, copies: string): { changes?: TicketChanges; errors: Set<TicketField> } {
  const parsed = changesSchema.safeParse({
    wagerCents: parseEuroInput(wager),
    donationCents: donationCentsOf(donation),
    copies: copiesOf(copies)
  });
  return parsed.success ? { changes: parsed.data, errors: new Set() } : { errors: fieldsOf(parsed.error) };
}

/** The first field to fix, in the order shown; undefined when nothing is wrong. */
export function firstWrong(errors: ReadonlySet<TicketField>): TicketField | undefined {
  return ORDER.find(field => errors.has(field));
}
