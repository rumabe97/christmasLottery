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
  it('gives the ticket with its donation and its slips', () => {
    expect(readNewTicket('07214', '4', '1', '1')).toEqual({
      ticket: { number: '07214', wagerCents: 400, donationCents: 100, copies: 1 },
      errors: new Set()
    });
    expect(readNewTicket('07214', '4', '', ' 3 ').ticket).toEqual({ number: '07214', wagerCents: 400, donationCents: 0, copies: 3 });
  });

  it('names every field it gets wrong, never a typo turned into 0', () => {
    expect(readNewTicket('72', '0', 'x', '1,5').errors).toEqual(new Set(['number', 'wager', 'donation', 'copies']));
  });

  it('refuses an empty count of slips, none, or more than the engine takes', () => {
    for (const copies of ['', '0', '101']) expect(readNewTicket('07214', '4', '', copies).errors).toEqual(new Set(['copies']));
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
