import { describe, expect, it } from 'vitest';
import { reconcile } from './reconcile';
import { EMPTY_SLOTS } from './slots';

const slots = { ...EMPTY_SLOTS, first: '12345' };

describe('reconcile', () => {
  it('finds the pedrea as a residual of exactly one pedrea prize, also on a prized number', () => {
    const official = new Map([
      ['12346', 210_000],
      ['12347', 20_000],
      ['55550', 10_000],
      ['00005', 2_000]
    ]);
    expect(reconcile(official, slots)).toEqual({ pedrea: ['12347', '55550'], unreconciled: [] });
  });

  it('marks any other residual unreconciled, sorted', () => {
    const official = new Map([
      ['99999', 3_000],
      ['00005', 0],
      ['12345', 40_000_000]
    ]);
    expect(reconcile(official, slots)).toEqual({ pedrea: [], unreconciled: ['00005', '99999'] });
  });
});
