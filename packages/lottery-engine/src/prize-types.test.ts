import { describe, expect, it } from 'vitest';
import { addCents, roundCents, ZERO_CENTS } from './money';
import { PRIZE_TYPES, byPrizeType } from './prize-types';
import { checkTicket } from './result';
import { totals } from './totals';
import { drawWith } from '../scripts/fixtures';

const draw = drawWith({ first: '12345', second: '67890' });
const tickets = [
  { number: '12345', wagerCents: 2000 },
  { number: '12346', wagerCents: 500 },
  { number: '67899', wagerCents: 2000 },
  { number: '00005', wagerCents: 3000 }
];
const results = tickets.map(ticket => checkTicket(ticket, draw));

describe('byPrizeType', () => {
  it('splits winnings into the six kinds of prize, scaled to each wager', () => {
    const split = byPrizeType(tickets, results);
    expect(roundCents(split.direct)).toBe(40_000_000);
    expect(roundCents(split.approximations)).toBe(50_000);
    expect(roundCents(split.refund)).toBe(3_000);
    expect(roundCents(split.pedrea)).toBe(0);
  });

  it('sums exactly to the gross total', () => {
    const split = byPrizeType(tickets, results);
    const sum = PRIZE_TYPES.reduce((total, type) => addCents(total, split[type]), ZERO_CENTS);
    expect(sum).toEqual(totals(results, 'final').grossCents);
  });

  it('scales every line by the copies', () => {
    const copied = [{ number: '12345', wagerCents: 2000, copies: 3 }];
    const split = byPrizeType(
      copied,
      copied.map(ticket => checkTicket(ticket, draw))
    );
    expect(roundCents(split.direct)).toBe(120_000_000);
    expect(roundCents(split.approximations)).toBe(0);
  });

  it('counts nothing for a result whose ticket is missing', () => {
    const split = byPrizeType([], [checkTicket({ number: '12345', wagerCents: 2000 }, draw)]);
    expect(roundCents(split.direct)).toBe(0);
  });

  it('is all zero with no tickets', () => {
    const split = byPrizeType([], []);
    expect(PRIZE_TYPES.every(type => roundCents(split[type]) === 0)).toBe(true);
  });
});
