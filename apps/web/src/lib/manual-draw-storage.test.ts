import { EMPTY_SLOTS } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { parseManualDraw, serializeManualDraw } from './manual-draw-storage';

const manual = {
  year: 2026,
  slots: { ...EMPTY_SLOTS, first: '00042', fifth: ['11111', null, null, null, null, null, null, null] as typeof EMPTY_SLOTS.fifth },
  savedAt: '2026-12-22T09:30:00.000Z'
};

describe('parseManualDraw', () => {
  it('reads back what was stored', () => {
    expect(parseManualDraw(serializeManualDraw(manual))).toEqual(manual);
  });

  it('is nothing for nothing stored, broken JSON or a shape it does not know', () => {
    expect(parseManualDraw(null)).toBeNull();
    expect(parseManualDraw('{not json')).toBeNull();
    expect(parseManualDraw(JSON.stringify({ ...manual, year: 'x' }))).toBeNull();
    expect(parseManualDraw(JSON.stringify({ ...manual, slots: { ...manual.slots, first: '42' } }))).toBeNull();
  });

  it('refuses a number typed in two prizes', () => {
    expect(parseManualDraw(JSON.stringify({ ...manual, slots: { ...manual.slots, second: '00042' } }))).toBeNull();
  });
});
