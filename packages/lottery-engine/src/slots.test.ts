import { describe, expect, it } from 'vitest';
import { EMPTY_SLOTS, SLOT_IDS, drawSlotsSchema, drawnNumbers, slotRecord, slotsFromRecord, type DrawSlots } from './slots';

const slots: DrawSlots = {
  first: '00001',
  second: '00002',
  third: null,
  fourth: ['00004', '00005'],
  fifth: ['00006', null, '00008', '00009', '00010', '00011', '00012', '00013']
};

describe('slots', () => {
  it('names the thirteen slots in the feed order', () => {
    expect(SLOT_IDS).toHaveLength(13);
    expect(Object.keys(slotRecord(slots))).toEqual([...SLOT_IDS]);
  });

  it('turns a record back into the same slots', () => {
    expect(slotsFromRecord(slotRecord(slots))).toEqual(slots);
  });

  it('lists the drawn numbers and skips the empty slots', () => {
    expect(drawnNumbers(slots)).toEqual([
      '00001',
      '00002',
      '00004',
      '00005',
      '00006',
      '00008',
      '00009',
      '00010',
      '00011',
      '00012',
      '00013'
    ]);
    expect(drawnNumbers(EMPTY_SLOTS)).toEqual([]);
  });

  it('refuses a slot that is not five digits, and a missing position', () => {
    expect(drawSlotsSchema.safeParse(slots).success).toBe(true);
    expect(drawSlotsSchema.safeParse({ ...slots, first: '1' }).success).toBe(false);
    expect(drawSlotsSchema.safeParse({ ...slots, fourth: ['00004'] }).success).toBe(false);
  });
});
