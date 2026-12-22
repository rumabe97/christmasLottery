import { EMPTY_SLOTS, PRIZE_PER_DECIMO_CENTS, SLOT_IDS } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { categoryOf, topPrizeRows } from './top-prizes';

describe('categoryOf', () => {
  it.each([
    ['first', 'first'],
    ['second', 'second'],
    ['third', 'third'],
    ['fourth2', 'fourth'],
    ['fifth8', 'fifth']
  ] as const)('files %s under %s', (id, category) => {
    expect(categoryOf(id)).toBe(category);
  });
});

describe('topPrizeRows', () => {
  it('lists the thirteen slots, all pending, before anything is read', () => {
    const rows = topPrizeRows(undefined, new Set());
    expect(rows.map(row => row.id)).toEqual([...SLOT_IDS]);
    expect(rows.every(row => row.number === null && !row.mine)).toBe(true);
    expect(topPrizeRows(EMPTY_SLOTS, new Set())).toEqual(rows);
  });

  it('gives each slot the engine amount per décimo, its number, and whether it is held here', () => {
    const slots = { ...EMPTY_SLOTS, first: '79432', fourth: ['12345', null] as [string, null] };
    const rows = topPrizeRows(slots, new Set(['12345', '00001']));
    expect(rows[0]).toEqual({ id: 'first', category: 'first', cents: PRIZE_PER_DECIMO_CENTS.first, number: '79432', mine: false });
    expect(rows[3]).toEqual({ id: 'fourth1', category: 'fourth', cents: PRIZE_PER_DECIMO_CENTS.fourth, number: '12345', mine: true });
    expect(rows[4]?.number).toBeNull();
  });
});
