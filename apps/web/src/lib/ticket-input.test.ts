import { describe, expect, it } from 'vitest';
import { copiesOf, donationCentsOf, firstWrong, readChanges, readNewTicket } from './ticket-input';

describe('donationCentsOf', () => {
  it('reads an empty field as no donation, an amount as its cents, anything else as NaN', () => {
    expect(donationCentsOf('  ')).toBe(0);
    expect(donationCentsOf('1,50')).toBe(150);
    expect(donationCentsOf('uno')).toBeNaN();
  });
});

describe('copiesOf', () => {
  it('reads whole digits only', () => {
    expect(copiesOf(' 3 ')).toBe(3);
    expect(copiesOf('2,5')).toBeNaN();
    expect(copiesOf('')).toBeNaN();
  });
});

describe('readNewTicket', () => {
  it('gives the ticket with one slip and its donation', () => {
    expect(readNewTicket('07214', '4', '1')).toEqual({
      ticket: { number: '07214', wagerCents: 400, donationCents: 100, copies: 1 },
      errors: new Set()
    });
  });

  it('names every field it gets wrong, never a typo turned into 0', () => {
    expect(readNewTicket('72', '0', 'x').errors).toEqual(new Set(['number', 'wager', 'donation']));
  });
});

describe('readChanges', () => {
  it('gives the new amounts and the slips', () => {
    expect(readChanges('4,00', '', '3')).toEqual({ changes: { wagerCents: 400, donationCents: 0, copies: 3 }, errors: new Set() });
  });

  it('refuses no slips, too many, or a part of one', () => {
    expect(readChanges('4', '', '0').errors).toEqual(new Set(['copies']));
    expect(readChanges('4', '', '101').errors).toEqual(new Set(['copies']));
    expect(readChanges('', '1', '1,5').errors).toEqual(new Set(['wager', 'copies']));
  });
});

describe('firstWrong', () => {
  it('is the first wrong field in the order shown', () => {
    expect(firstWrong(new Set(['copies', 'wager']))).toBe('wager');
    expect(firstWrong(new Set())).toBeUndefined();
  });
});
