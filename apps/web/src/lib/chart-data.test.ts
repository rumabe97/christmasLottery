import { checkTicket, roundCents, totals } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { fraction, ticketRows, typeRows } from './chart-data';
import { emptySnapshotFor } from './test-snapshot';

const notYet = emptySnapshotFor('in_progress');
const drawn = emptySnapshotFor('in_progress', { slots: { ...notYet.slots, first: '12345' } });
const tickets = [
  { id: 'refund', number: '55555', wagerCents: 2000, donationCents: 0, copies: 1 },
  { id: 'first', number: '12345', wagerCents: 2000, donationCents: 0, copies: 1 },
  { id: 'near', number: '12346', wagerCents: 500, donationCents: 0, copies: 1 },
  { id: 'loser', number: '00001', wagerCents: 2000, donationCents: 0, copies: 1 }
];
const results = tickets.map(ticket => checkTicket(ticket, drawn));

describe('ticketRows', () => {
  it('puts the best ticket first and the worst last, ties by number', () => {
    expect(ticketRows(tickets, results).map(row => row.id)).toEqual(['first', 'near', 'refund', 'loser']);
  });

  it("carries each ticket's own figures as the engine gave them", () => {
    const [best] = ticketRows(tickets, results);
    expect(best).toEqual({
      id: 'first',
      number: '12345',
      spentCents: 2000,
      grossCents: 40_000_000,
      netCents: roundCents(results[1]?.netCents ?? { numerator: 0n, denominator: 1n }),
      balanceCents: 40_000_000 - 2000,
      categories: ['first']
    });
  });

  it('counts a donation in what a ticket cost, never in what it won', () => {
    const donor = { id: 'donor', number: '12345', wagerCents: 400, donationCents: 100, copies: 1 };
    const [row] = ticketRows([donor], [checkTicket(donor, drawn)]);
    expect(row).toMatchObject({ spentCents: 500, grossCents: 8_000_000, balanceCents: 8_000_000 - 500 });
  });

  it('leaves out a ticket that has no result yet', () => {
    expect(ticketRows(tickets, results.slice(0, 2)).map(row => row.id)).toEqual(['first', 'refund']);
  });
});

describe('typeRows', () => {
  it('splits the gross total by kind of prize, exactly, the largest first', () => {
    const rows = typeRows(tickets, results);
    expect(rows).toHaveLength(6);
    expect(rows[0]).toMatchObject({ type: 'direct', cents: 40_000_000 });
    expect(rows.reduce((sum, row) => sum + row.cents, 0)).toBe(roundCents(totals(results, 'in_progress').grossCents));
    expect(rows.reduce((sum, row) => sum + row.share, 0)).toBeCloseTo(1);
  });

  it('adds up to the rounded gross total when a share leaves half a cent', () => {
    // An approximation to the second prize on 3,33 € is 62.5 % of a cent short of whole cents.
    const second = emptySnapshotFor('in_progress', { slots: { ...notYet.slots, second: '22222' } });
    const odd = [{ id: 'odd', number: '22223', wagerCents: 333, donationCents: 0, copies: 1 }];
    const oddResults = odd.map(ticket => checkTicket(ticket, second));
    const rows = typeRows(odd, oddResults);
    expect(rows.find(row => row.type === 'approximations')?.cents).toBeGreaterThan(0);
    expect(rows.reduce((sum, row) => sum + row.cents, 0)).toBe(roundCents(totals(oddResults, 'in_progress').grossCents));
  });

  it('keeps the programme order and no share when nothing was won', () => {
    const none = tickets.map(ticket => checkTicket(ticket, notYet));
    expect(typeRows(tickets, none).map(row => [row.type, row.share])).toEqual([
      ['direct', 0],
      ['pedrea', 0],
      ['approximations', 0],
      ['hundreds', 0],
      ['endings', 0],
      ['refund', 0]
    ]);
  });
});

describe('fraction', () => {
  it('is the share of the scale a value fills, kept between 0 and 1', () => {
    expect(fraction(5, 20)).toBe(0.25);
    expect(fraction(30, 20)).toBe(1);
    expect(fraction(-1, 20)).toBe(0);
    expect(fraction(5, 0)).toBe(0);
  });
});
