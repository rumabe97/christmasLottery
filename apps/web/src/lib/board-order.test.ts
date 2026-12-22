import { checkTicket } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { boardOrder, ordersByWinnings } from './board-order';
import { emptySnapshotFor } from './test-snapshot';

const notYet = emptySnapshotFor('in_progress');
const drawn = emptySnapshotFor('in_progress', { slots: { ...notYet.slots, first: '12345' } });
const tickets = [
  { id: 'loser', number: '00001', wagerCents: 2000 },
  { id: 'refund', number: '55555', wagerCents: 2000 },
  { id: 'near', number: '12346', wagerCents: 500 },
  { id: 'first', number: '12345', wagerCents: 2000 },
  { id: 'loser-2', number: '00002', wagerCents: 2000 }
];
const results = tickets.map(ticket => checkTicket(ticket, drawn));
const ids = (entries: ReturnType<typeof boardOrder>): string[] => entries.map(entry => entry.ticket.id);

describe('boardOrder', () => {
  it('keeps the order they were added in before there is a draw', () => {
    expect(ids(boardOrder(tickets, undefined, undefined))).toEqual(['loser', 'refund', 'near', 'first', 'loser-2']);
  });

  it('keeps the order they were added in before the draw starts', () => {
    expect(ids(boardOrder(tickets, results, 'not_started'))).toEqual(['loser', 'refund', 'near', 'first', 'loser-2']);
  });

  it('puts the most won first once the draw is under way, ties in the order they were added', () => {
    expect(ids(boardOrder(tickets, results, 'in_progress'))).toEqual(['first', 'near', 'refund', 'loser', 'loser-2']);
  });

  it("carries each ticket's stored place and result with it", () => {
    const [best] = boardOrder(tickets, results, 'final');
    expect(best?.index).toBe(3);
    expect(best?.result).toBe(results[3]);
  });

  it('treats a ticket without a result as having won nothing', () => {
    expect(ids(boardOrder(tickets, results.slice(0, 2), 'finished'))).toEqual(['refund', 'loser', 'near', 'first', 'loser-2']);
  });
});

describe('ordersByWinnings', () => {
  it('orders only once the draw has started and been read', () => {
    expect(ordersByWinnings(undefined, 'in_progress')).toBe(false);
    expect(ordersByWinnings(results, undefined)).toBe(false);
    expect(ordersByWinnings(results, 'not_started')).toBe(false);
    expect(ordersByWinnings(results, 'final')).toBe(true);
  });
});
