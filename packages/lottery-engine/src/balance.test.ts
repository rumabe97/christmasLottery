import { describe, expect, it } from 'vitest';
import { balance } from './balance';
import { roundCents } from './money';
import { checkTicket } from './result';
import { drawWith } from '../scripts/fixtures';

const draw = drawWith({ first: '12345' });
const winner = { number: '12345', wagerCents: 2000, donationCents: 0, copies: 1 };
const loser = { number: '55550', wagerCents: 2000, donationCents: 0, copies: 1 };
const tickets = [winner, loser];
const results = tickets.map(ticket => checkTicket(ticket, draw));
const won = checkTicket(winner, draw);
const lostResult = checkTicket(loser, draw);

describe('balance', () => {
  it('shows the first prize at 400,000 € before tax and 328,000 € after, minus what was played', () => {
    const one = balance([winner], [won], 'final');
    expect(one.playedCents).toBe(2000);
    expect(roundCents(one.grossCents)).toBe(40_000_000);
    expect(roundCents(one.netCents)).toBe(32_800_000);
    expect(roundCents(one.grossBalanceCents)).toBe(39_998_000);
    expect(roundCents(one.netBalanceCents)).toBe(32_798_000);
    expect(one.recovered).toBe(20_000);
    expect(one).toMatchObject({ known: true, partial: false });
  });

  it('is a loss of what was played when nothing won, and not known before the draw', () => {
    const lost = balance([loser], [lostResult], 'final');
    expect(roundCents(lost.grossBalanceCents)).toBe(-2000);
    expect(roundCents(lost.netBalanceCents)).toBe(-2000);
    expect(lost.recovered).toBe(0);
    expect(balance(tickets, results, 'not_started')).toMatchObject({ known: false, partial: true });
  });

  it('measures the balances and what came back against what was spent, and leaves the prize alone', () => {
    const donating = { number: '12345', wagerCents: 2000, donationCents: 500, copies: 1 };
    const one = balance([donating], [checkTicket(donating, draw)], 'final');
    expect(one).toMatchObject({ playedCents: 2000, donatedCents: 500, spentCents: 2500 });
    expect(roundCents(one.grossCents)).toBe(40_000_000);
    expect(roundCents(one.netCents)).toBe(32_800_000);
    expect(roundCents(one.grossBalanceCents)).toBe(39_997_500);
    expect(roundCents(one.netBalanceCents)).toBe(32_797_500);
    expect(one.recovered).toBe(16_000);
  });

  it('counts every copy in what was played, donated and spent', () => {
    const triple = { number: '12345', wagerCents: 2000, donationCents: 500, copies: 3 };
    const three = balance([triple], [checkTicket(triple, draw)], 'final');
    expect(three).toMatchObject({ playedCents: 6000, donatedCents: 1500, spentCents: 7500 });
    expect(roundCents(three.grossCents)).toBe(120_000_000);
    expect(roundCents(three.grossBalanceCents)).toBe(119_992_500);
    expect(three.recovered).toBe(16_000);
  });

  it('is zero with no tickets', () => {
    const none = balance([], [], 'in_progress');
    expect(none.playedCents).toBe(0);
    expect(none.recovered).toBe(0);
    expect(roundCents(none.grossBalanceCents)).toBe(0);
  });
});
