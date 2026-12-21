import type { DrawSnapshot, DrawStatus } from '@christmas-lottery/lottery-engine';
import { EMPTY_SLOTS, defaultStartsAt } from '@christmas-lottery/lottery-engine';

/** A snapshot of the 2026 draw with nothing drawn, for unit tests. */
export function emptySnapshotFor(status: DrawStatus, overrides: Partial<DrawSnapshot> = {}): DrawSnapshot {
  return {
    year: 2026,
    status,
    startsAt: defaultStartsAt(2026),
    updatedAt: null,
    slots: EMPTY_SLOTS,
    pedrea: [],
    unreconciled: [],
    source: 'feed',
    ...overrides
  };
}
