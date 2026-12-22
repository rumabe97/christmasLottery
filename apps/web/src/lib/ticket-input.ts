import type { NewTicket, Ticket } from '@christmas-lottery/lottery-engine';
import { newTicketSchema } from '@christmas-lottery/lottery-engine';
import { parseEuroInput } from './money';

/**
 * What a person typed into the add form or a ticket's edit, read by the engine's own rules:
 * the ticket, or the fields it gets wrong. Pure, so both forms say the same thing.
 */
export type TicketField = 'number' | 'wager' | 'donation' | 'copies';

/** The fields in the order they are shown: the first wrong one takes the focus. */
const ORDER: readonly TicketField[] = ['number', 'wager', 'donation', 'copies'];

const FIELD_OF: Partial<Record<PropertyKey, TicketField>> = {
  number: 'number',
  wagerCents: 'wager',
  donationCents: 'donation',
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

function fieldsOf(issues: readonly { path: readonly PropertyKey[] }[]): Set<TicketField> {
  return new Set(issues.map(issue => FIELD_OF[issue.path[0] ?? ''] ?? 'wager'));
}

/** A new ticket from the add form: its number, what it plays and any donation. */
export function readNewTicket(number: string, wager: string, donation: string): { ticket?: NewTicket; errors: Set<TicketField> } {
  const parsed = newTicketSchema.safeParse({ number, wagerCents: parseEuroInput(wager), donationCents: donationCentsOf(donation) });
  return parsed.success ? { ticket: parsed.data, errors: new Set() } : { errors: fieldsOf(parsed.error.issues) };
}

/** A stored ticket's new amounts from its edit: what each slip plays, its donation, how many slips. */
export function readChanges(wager: string, donation: string, copies: string): { changes?: TicketChanges; errors: Set<TicketField> } {
  const parsed = changesSchema.safeParse({
    wagerCents: parseEuroInput(wager),
    donationCents: donationCentsOf(donation),
    copies: copiesOf(copies)
  });
  return parsed.success ? { changes: parsed.data, errors: new Set() } : { errors: fieldsOf(parsed.error.issues) };
}

/** The first field to fix, in the order shown; undefined when nothing is wrong. */
export function firstWrong(errors: ReadonlySet<TicketField>): TicketField | undefined {
  return ORDER.find(field => errors.has(field));
}
