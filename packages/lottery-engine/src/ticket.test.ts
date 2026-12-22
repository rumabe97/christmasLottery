import { describe, expect, it } from 'vitest';
import {
  MAX_WAGER_CENTS,
  copiesSchema,
  donationCentsSchema,
  newTicketSchema,
  spentCents,
  ticketNumberSchema,
  wagerCentsSchema
} from './ticket';
import { shareOfDecimo } from './share';

describe('ticketNumberSchema', () => {
  it.each(['00000', '07214', '99999'])('accepts the five-digit number %s', number => {
    expect(ticketNumberSchema.safeParse(number).success).toBe(true);
  });

  it.each(['7214', '100000', '12a45', ' 12345', ''])('refuses %j', number => {
    expect(ticketNumberSchema.safeParse(number).success).toBe(false);
  });
});

describe('wagerCentsSchema', () => {
  it('accepts a share, one décimo and the maximum', () => {
    for (const cents of [500, 2000, MAX_WAGER_CENTS]) expect(wagerCentsSchema.safeParse(cents).success).toBe(true);
  });

  it('refuses nothing, a fraction of a cent and an amount past the maximum', () => {
    for (const cents of [0, -2000, 12.5, MAX_WAGER_CENTS + 1]) expect(wagerCentsSchema.safeParse(cents).success).toBe(false);
  });
});

describe('newTicketSchema', () => {
  it('keeps the leading zeros of a number', () => {
    expect(newTicketSchema.parse({ number: '00042', wagerCents: 2000 })).toEqual({
      number: '00042',
      wagerCents: 2000,
      donationCents: 0,
      copies: 1
    });
  });

  it('parses a ticket stored before donations existed with a donation of zero', () => {
    expect(newTicketSchema.parse({ number: '12345', wagerCents: 500 }).donationCents).toBe(0);
  });

  it('keeps a donation given with the ticket', () => {
    expect(newTicketSchema.parse({ number: '12345', wagerCents: 500, donationCents: 100 }).donationCents).toBe(100);
  });
});

describe('donationCentsSchema', () => {
  it('accepts nothing, a euro and the maximum', () => {
    for (const cents of [0, 100, MAX_WAGER_CENTS]) expect(donationCentsSchema.safeParse(cents).success).toBe(true);
  });

  it('refuses a negative, a fraction of a cent and an amount past the maximum', () => {
    for (const cents of [-1, 0.5, MAX_WAGER_CENTS + 1]) expect(donationCentsSchema.safeParse(cents).success).toBe(false);
  });
});

describe('copiesSchema', () => {
  it('accepts one and a hundred', () => {
    for (const copies of [1, 100]) expect(copiesSchema.safeParse(copies).success).toBe(true);
  });

  it('refuses none, 101 and a fraction', () => {
    for (const copies of [0, 101, 1.5]) expect(copiesSchema.safeParse(copies).success).toBe(false);
  });

  it('is one for a ticket stored before copies existed', () => {
    expect(newTicketSchema.parse({ number: '12345', wagerCents: 500 }).copies).toBe(1);
  });
});

describe('spentCents', () => {
  it('is every copy of the wager plus the donation', () => {
    expect(spentCents({ wagerCents: 400, donationCents: 100, copies: 1 })).toBe(500);
    expect(spentCents({ wagerCents: 400, donationCents: 100, copies: 3 })).toBe(1500);
  });
});

describe('shareOfDecimo', () => {
  it('is the wager over the price of a décimo, unreduced', () => {
    expect(shareOfDecimo(500)).toEqual({ numerator: 500, denominator: 2000 });
    expect(shareOfDecimo(6000)).toEqual({ numerator: 6000, denominator: 2000 });
  });
});
