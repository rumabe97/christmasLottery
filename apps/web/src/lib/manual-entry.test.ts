import { EMPTY_SLOTS } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { checkManualEntry, isEmptyEntry, slotTexts } from './manual-entry';

const empty = slotTexts(undefined);

describe('slotTexts', () => {
  it('is empty without an entry and shows what an entry holds', () => {
    expect(Object.values(empty).every(text => text === '')).toBe(true);
    const texts = slotTexts({ ...EMPTY_SLOTS, first: '00042', fourth: [null, '77777'] });
    expect(texts).toMatchObject({ first: '00042', fourth1: '', fourth2: '77777' });
  });
});

describe('checkManualEntry', () => {
  it('turns the typed fields into the thirteen slots, empty ones null', () => {
    const { slots, errors } = checkManualEntry({ ...empty, first: '00042', fifth8: ' 11111 ' });
    expect(errors).toEqual({});
    expect(slots).toEqual({ ...EMPTY_SLOTS, first: '00042', fifth: [null, null, null, null, null, null, null, '11111'] });
  });

  it('accepts everything empty', () => {
    expect(checkManualEntry(empty)).toEqual({ slots: EMPTY_SLOTS, errors: {} });
  });

  it('refuses a number that is not five digits', () => {
    const { slots, errors } = checkManualEntry({ ...empty, first: '42', second: '123456' });
    expect(slots).toBeUndefined();
    expect(errors).toEqual({ first: 'format', second: 'format' });
  });

  it('refuses a number typed in a second place, and only the second', () => {
    const { slots, errors } = checkManualEntry({ ...empty, first: '00042', fifth3: '00042', fifth4: '00042' });
    expect(slots).toBeUndefined();
    expect(errors).toEqual({ fifth3: 'duplicate', fifth4: 'duplicate' });
  });
});

describe('isEmptyEntry', () => {
  it('is true only when no field holds a number', () => {
    expect(isEmptyEntry(EMPTY_SLOTS)).toBe(true);
    expect(isEmptyEntry({ ...EMPTY_SLOTS, third: '00042' })).toBe(false);
  });
});
