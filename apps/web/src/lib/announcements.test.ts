import { checkTicket } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { newlyWon, resultKeys, type CheckedTicket } from './announcements';
import { emptySnapshotFor } from './test-snapshot';

const notYet = emptySnapshotFor('in_progress');
const fifth = emptySnapshotFor('in_progress', {
  slots: { ...notYet.slots, fifth: ['07214', null, null, null, null, null, null, null] }
});

const check = (snapshot: typeof notYet): CheckedTicket[] =>
  [
    { id: 'a', number: '07214', wagerCents: 2000 },
    { id: 'b', number: '12345', wagerCents: 500 }
  ].map(ticket => ({ id: ticket.id, number: ticket.number, result: checkTicket(ticket, snapshot) }));

describe('newlyWon', () => {
  it('announces nothing on the first check', () => {
    expect(newlyWon(undefined, check(fifth))).toEqual([]);
  });

  it('announces a ticket that has just won, and only that one', () => {
    const won = newlyWon(resultKeys(check(notYet)), check(fifth));
    expect(won.map(ticket => ticket.number)).toEqual(['07214']);
  });

  it('stays quiet when a refresh changes nothing, or for a ticket it had not seen', () => {
    expect(newlyWon(resultKeys(check(fifth)), check(fifth))).toEqual([]);
    expect(newlyWon(new Map(), check(fifth))).toEqual([]);
  });
});
