import { describe, expect, it } from 'vitest';
import { drawStatusFromFeed, yearOfTimestamp } from './feed-status';

describe('drawStatusFromFeed', () => {
  it.each([
    [0, 'not_started'],
    [1, 'in_progress'],
    [2, 'finished'],
    [3, 'finished'],
    [4, 'final']
  ])('reads %i as %s', (code, status) => {
    expect(drawStatusFromFeed(code)).toBe(status);
  });

  it.each([-1, 5, 99])('gives no status for %i', code => {
    expect(drawStatusFromFeed(code)).toBeNull();
  });
});

describe('yearOfTimestamp', () => {
  it('reads the year in Madrid, not in UTC', () => {
    expect(yearOfTimestamp(1766414850)).toBe(2025);
    // 2025-12-31T23:30:00Z is already 2026 in Madrid.
    expect(yearOfTimestamp(1767223800)).toBe(2026);
  });
});
