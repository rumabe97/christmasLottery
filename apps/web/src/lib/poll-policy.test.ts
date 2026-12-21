import { emptySnapshotFor } from './test-snapshot';
import { describe, expect, it } from 'vitest';
import { MAX_WAIT_MS, POLL_INTERVAL_MS, nextPollDelay } from './poll-policy';

const START = Date.parse('2026-12-22T09:00:00+01:00');
const MINUTE = 60_000;

describe('nextPollDelay', () => {
  it('retries in 30 s when there is no snapshot yet', () => {
    expect(nextPollDelay(undefined, START)).toBe(POLL_INTERVAL_MS);
  });

  it('stops once the list is final', () => {
    expect(nextPollDelay(emptySnapshotFor('final'), START)).toBeNull();
  });

  it('polls every 30 s while the draw runs and while its list is provisional', () => {
    expect(nextPollDelay(emptySnapshotFor('in_progress'), START)).toBe(POLL_INTERVAL_MS);
    expect(nextPollDelay(emptySnapshotFor('finished'), START)).toBe(POLL_INTERVAL_MS);
  });

  it('polls every 30 s from 15 minutes before the start, and after it while the feed still says not started', () => {
    const snapshot = emptySnapshotFor('not_started');
    expect(nextPollDelay(snapshot, START - 15 * MINUTE)).toBe(POLL_INTERVAL_MS);
    expect(nextPollDelay(snapshot, START + 5 * MINUTE)).toBe(POLL_INTERVAL_MS);
  });

  it('waits for the window to open before the draw, an hour at most', () => {
    const snapshot = emptySnapshotFor('not_started');
    expect(nextPollDelay(snapshot, START - 20 * MINUTE)).toBe(5 * MINUTE);
    expect(nextPollDelay(snapshot, START - 24 * 60 * MINUTE)).toBe(MAX_WAIT_MS);
  });
});
