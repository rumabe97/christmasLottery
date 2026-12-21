import { describe, expect, it } from 'vitest';
import { MAX_WAGER_CENTS, newTicketSchema, ticketNumberSchema, wagerCentsSchema } from './ticket';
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
    expect(newTicketSchema.parse({ number: '00042', wagerCents: 2000 })).toEqual({ number: '00042', wagerCents: 2000 });
  });
});

describe('shareOfDecimo', () => {
  it('is the wager over the price of a décimo, unreduced', () => {
    expect(shareOfDecimo(500)).toEqual({ numerator: 500, denominator: 2000 });
    expect(shareOfDecimo(6000)).toEqual({ numerator: 6000, denominator: 2000 });
  });
});
