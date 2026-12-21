import { describe, expect, it } from 'vitest';
import { totals } from './totals';
import { checkTicket } from './result';
import { roundCents } from './money';
import { drawWith } from '../scripts/fixtures';

const draw = drawWith({ first: '12345' });
const results = [
  checkTicket({ number: '12345', wagerCents: 500 }, draw),
  checkTicket({ number: '00005', wagerCents: 6000 }, draw),
  checkTicket({ number: '55550', wagerCents: 2000 }, draw)
];

describe('totals', () => {
  it('sums gross and net exactly and counts the tickets that won', () => {
    const sum = totals(results, 'final');
    expect(roundCents(sum.grossCents)).toBe(10_000_000 + 6_000);
    expect(roundCents(sum.netCents)).toBe(8_200_000 + 6_000);
    expect(sum.won).toBe(2);
    expect(sum.partial).toBe(false);
  });

  it('is partial until the list is final, and zero with no tickets', () => {
    expect(totals(results, 'finished').partial).toBe(true);
    expect(totals([], 'in_progress')).toMatchObject({ won: 0, partial: true, grossCents: { numerator: 0n } });
  });
});
