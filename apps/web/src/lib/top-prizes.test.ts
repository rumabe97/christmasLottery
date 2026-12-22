import { EMPTY_SLOTS, PRIZE_PER_DECIMO_CENTS, SLOT_IDS } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { topPrizeRows } from './top-prizes';

describe('topPrizeRows', () => {
  it('lists the thirteen slots, none drawn, before anything is read and before the draw', () => {
    const rows = topPrizeRows(undefined, new Set());
    expect(rows.map(row => row.id)).toEqual([...SLOT_IDS]);
    expect(rows.every(row => row.number === null && !row.mine)).toBe(true);
    expect(topPrizeRows(EMPTY_SLOTS, new Set())).toEqual(rows);
  });

  it('gives each slot what its prize pays per décimo', () => {
    expect(topPrizeRows(undefined, new Set()).map(row => row.cents)).toEqual([
      PRIZE_PER_DECIMO_CENTS.first,
      PRIZE_PER_DECIMO_CENTS.second,
      PRIZE_PER_DECIMO_CENTS.third,
      ...Array<number>(2).fill(PRIZE_PER_DECIMO_CENTS.fourth),
      ...Array<number>(8).fill(PRIZE_PER_DECIMO_CENTS.fifth)
    ]);
  });

  it('gives each slot its number, and whether it is held here', () => {
    const slots = { ...EMPTY_SLOTS, first: '79432', fourth: ['12345', null] as [string, null] };
    const rows = topPrizeRows(slots, new Set(['12345', '00001']));
    expect(rows[0]).toEqual({ id: 'first', cents: PRIZE_PER_DECIMO_CENTS.first, number: '79432', mine: false });
    expect(rows[3]).toEqual({ id: 'fourth1', cents: PRIZE_PER_DECIMO_CENTS.fourth, number: '12345', mine: true });
    expect(rows[4]?.number).toBeNull();
  });
});
