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

  it('explains a total the list has not caught up on: some derived lines, or some plus a pedrea prize', () => {
    const official = new Map([
      ['12355', 0],
      ['00015', 2_000],
      ['12305', 10_000],
      ['77775', 10_000],
      ['12346', 10_000]
    ]);
    // 12305: same hundred and refund (12,000) shown as 10,000 is the hundred alone, not a pedrea.
    // 77775: only the refund (2,000) derives, so 10,000 is a pedrea whose refund is still missing.
    expect(reconcile(official, slots)).toEqual({ pedrea: ['77775'], unreconciled: [] });
  });

  it('marks any other residual unreconciled, sorted', () => {
    const official = new Map([
      ['99999', 3_000],
      ['00005', 5_000],
      ['12345', 40_000_000]
    ]);
    expect(reconcile(official, slots)).toEqual({ pedrea: [], unreconciled: ['00005', '99999'] });
  });
});
