import { describe, expect, it } from 'vitest';
import { MAX_PEDREA, defaultStartsAt, drawSnapshotSchema, emptySnapshot } from './draw';

const valid = emptySnapshot(2026, 'not_started', defaultStartsAt(2026));

describe('drawSnapshotSchema', () => {
  it('accepts an empty snapshot, with a Z or an offset time', () => {
    expect(drawSnapshotSchema.safeParse(valid).success).toBe(true);
    expect(drawSnapshotSchema.safeParse({ ...valid, updatedAt: '2025-12-22T12:15:17.000Z' }).success).toBe(true);
  });

  it('starts the draw on 22 December at 09:00 Madrid time', () => {
    expect(valid.startsAt).toBe('2026-12-22T09:00:00+01:00');
  });

  it('refuses a pedrea that is unsorted, repeated or longer than the programme', () => {
    expect(drawSnapshotSchema.safeParse({ ...valid, pedrea: ['00002', '00001'] }).success).toBe(false);
    expect(drawSnapshotSchema.safeParse({ ...valid, pedrea: ['00001', '00001'] }).success).toBe(false);
    const tooMany = Array.from({ length: MAX_PEDREA + 1 }, (_, index) => String(index).padStart(5, '0'));
    expect(drawSnapshotSchema.safeParse({ ...valid, pedrea: tooMany }).success).toBe(false);
  });

  it('refuses more than 50 unreconciled numbers, an unknown status and a date without a zone', () => {
    const fiftyOne = Array.from({ length: 51 }, (_, index) => String(index).padStart(5, '0'));
    expect(drawSnapshotSchema.safeParse({ ...valid, unreconciled: fiftyOne }).success).toBe(false);
    expect(drawSnapshotSchema.safeParse({ ...valid, status: 'paused' }).success).toBe(false);
    expect(drawSnapshotSchema.safeParse({ ...valid, startsAt: '2026-12-22T09:00:00' }).success).toBe(false);
  });
});
