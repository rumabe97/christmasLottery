import { describe, expect, it } from 'vitest';
import { checkTicket } from './result';
import { roundCents } from './money';
import { drawWith } from '../scripts/fixtures';
import { defaultStartsAt, emptySnapshot } from './draw';

const draw = drawWith({ first: '12345' }, { unreconciled: ['77777'] });

describe('checkTicket', () => {
  it('gives a won ticket its lines, its share gross and net', () => {
    const result = checkTicket({ number: '12345', wagerCents: 500 }, draw);
    expect(result.state).toBe('won');
    expect(result.perDecimoCents).toBe(40_000_000);
    expect(roundCents(result.grossCents)).toBe(10_000_000);
    expect(roundCents(result.netCents)).toBe(8_200_000);
  });

  it('triples gross and net for three copies, the levy worked out per slip', () => {
    const one = checkTicket({ number: '12345', wagerCents: 2000 }, draw);
    const three = checkTicket({ number: '12345', wagerCents: 2000, copies: 3 }, draw);
    expect(roundCents(one.netCents)).toBe(32_800_000);
    expect(roundCents(three.grossCents)).toBe(120_000_000);
    expect(roundCents(three.netCents)).toBe(98_400_000);
  });

  it('says nothing only once the feed has finished, pending before and during the draw', () => {
    expect(checkTicket({ number: '55550', wagerCents: 2000 }, draw).state).toBe('pending');
    expect(checkTicket({ number: '55550', wagerCents: 2000 }, { ...draw, status: 'finished' }).state).toBe('nothing');
    expect(checkTicket({ number: '55550', wagerCents: 2000 }, { ...draw, status: 'final' }).state).toBe('nothing');
    // A hand entry never knows the pedrea, so it cannot say a ticket won nothing.
    expect(checkTicket({ number: '55550', wagerCents: 2000 }, { ...draw, status: 'final', source: 'manual' }).state).toBe('pending');
    const notStarted = emptySnapshot(2026, 'not_started', defaultStartsAt(2026));
    expect(checkTicket({ number: '55550', wagerCents: 2000 }, notStarted)).toMatchObject({
      state: 'pending',
      lines: [],
      perDecimoCents: 0
    });
  });

  it('marks an unreconciled number unknown, even with derived lines', () => {
    expect(checkTicket({ number: '77777', wagerCents: 2000 }, draw).state).toBe('unknown');
  });
});
