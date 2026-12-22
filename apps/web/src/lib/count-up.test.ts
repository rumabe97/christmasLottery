import { describe, expect, it } from 'vitest';
import { COUNT_UP_MS, countFrame, easeOut, shouldCount } from './count-up';

describe('easeOut', () => {
  it('starts at 0, ends at 1 and is past the middle at half time', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(0.5)).toBeGreaterThan(0.5);
  });
});

describe('countFrame', () => {
  it('starts from where it was', () => {
    expect(countFrame(0, 40_000_000, 0)).toEqual({ cents: 0, done: false });
  });

  it('ends exactly on the value, to the cent', () => {
    expect(countFrame(0, 32_798_037, COUNT_UP_MS)).toEqual({ cents: 32_798_037, done: true });
    expect(countFrame(0, 32_798_037, COUNT_UP_MS * 2)).toEqual({ cents: 32_798_037, done: true });
  });

  it('moves in whole euros on the way, so the cents do not flicker', () => {
    const { cents, done } = countFrame(0, 1_234_567, COUNT_UP_MS / 3);
    expect(done).toBe(false);
    expect(cents % 100).toBe(0);
    expect(cents).toBeGreaterThan(0);
    expect(cents).toBeLessThan(1_234_567);
  });

  it('only ever climbs towards the value', () => {
    const frames = [0, 100, 200, 400, 600, 800].map(elapsed => countFrame(0, 500_000, elapsed).cents);
    expect(frames).toEqual([...frames].sort((a, b) => a - b));
  });

  it('counts down to a loss and never shows minus zero', () => {
    expect(Object.is(countFrame(0, -2000, 1).cents, -0)).toBe(false);
    expect(countFrame(0, -2000, COUNT_UP_MS / 2).cents).toBeLessThan(0);
    expect(countFrame(0, -2000, COUNT_UP_MS).cents).toBe(-2000);
  });

  it('counts from a previous value, not from zero', () => {
    expect(countFrame(2000, 40_002_000, 0).cents).toBe(2000);
  });

  it('is done at once when it has no time to run', () => {
    expect(countFrame(0, 2000, 0, 0)).toEqual({ cents: 2000, done: true });
  });
});

describe('shouldCount', () => {
  it('counts a change', () => {
    expect(shouldCount(0, 2000, false)).toBe(true);
  });

  it('never counts under reduced motion: the value shows at once', () => {
    expect(shouldCount(0, 2000, true)).toBe(false);
  });

  it('does not count what did not change', () => {
    expect(shouldCount(2000, 2000, false)).toBe(false);
  });
});
