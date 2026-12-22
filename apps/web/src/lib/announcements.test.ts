import { checkTicket } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { nextHeard, newlyWon, resultKeys, type CheckedTicket, type Heard } from './announcements';
import { emptySnapshotFor } from './test-snapshot';

const notYet = emptySnapshotFor('in_progress');
const fifth = emptySnapshotFor('in_progress', {
  slots: { ...notYet.slots, fifth: ['07214', null, null, null, null, null, null, null] }
});

const check = (snapshot: typeof notYet): CheckedTicket[] =>
  [
    { id: 'a', number: '07214', wagerCents: 2000, donationCents: 0, copies: 1 },
    { id: 'b', number: '12345', wagerCents: 500, donationCents: 0, copies: 1 }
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

describe('nextHeard', () => {
  const tickets = [{ id: 'a' }, { id: 'b' }] as const;
  const quiet: Heard<typeof fifth, typeof tickets> = { snapshot: undefined, tickets, keys: undefined, message: '', saves: 0 };
  const say = (won: readonly CheckedTicket[]): string => won.map(ticket => ticket.number).join(',');

  it('announces the win of prizes saved by hand when there was no check before', () => {
    expect(nextHeard(quiet, { snapshot: fifth, tickets, checked: check(fifth), saves: 1 }, say).message).toBe('07214');
  });

  it('says nothing on a first load that already holds a hand entry', () => {
    expect(nextHeard(quiet, { snapshot: fifth, tickets, checked: check(fifth), saves: 0 }, say).message).toBe('');
  });

  it('empties the message when the check goes away, so a cleared win is never repeated', () => {
    const heard = nextHeard(quiet, { snapshot: fifth, tickets, checked: check(fifth), saves: 1 }, say);
    expect(nextHeard(heard, { snapshot: undefined, tickets, checked: undefined, saves: 1 }, say).message).toBe('');
  });
});
