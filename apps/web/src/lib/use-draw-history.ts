'use client';

import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';
import { HISTORY_STORAGE_KEY, parseHistory, pointsOf, recordPoint, serializeHistory } from './draw-history';
import type { DrawHistory, HistoryPoint, HistoryTotals } from './draw-history';
import { storageSubscription } from './storage-subscription';

const store = storageSubscription(HISTORY_STORAGE_KEY);
const NONE: readonly HistoryPoint[] = [];
let cache: { raw: string | null; history: DrawHistory | null } = { raw: null, history: null };

// Storage can refuse (a private window, a full quota): the chart then has no history instead of
// breaking the page. The same parsed value is returned while the stored string is unchanged:
// React compares snapshots by identity, and a fresh object each time would re-render forever.
function snapshot(): DrawHistory | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
  } catch {
    // Read as no history.
  }
  if (raw !== cache.raw) cache = { raw, history: parseHistory(raw) };
  return cache.history;
}

function record(year: number, totals: HistoryTotals): void {
  const current = snapshot();
  const next = recordPoint(current, year, totals, new Date().toISOString());
  if (next === current || next === null) return;
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, serializeHistory(next));
  } catch {
    // Not kept: the chart shows what this page could store.
  }
  store.notify();
}

/** The moment to record: the draw's year and the totals as shown; undefined while nothing is known. */
export interface HistoryEntry extends HistoryTotals {
  year: number;
  /** Changes only when the draw does; a point is recorded then, never for a ticket added or removed. */
  revision: string;
}

/**
 * The totals over this morning, recorded on this device while the page is open (FR-007): one
 * point each time the draw changes and the totals with it. Nothing on the server and in the first paint.
 */
export function useDrawHistory(entry: HistoryEntry | undefined): readonly HistoryPoint[] {
  const history = useSyncExternalStore(store.subscribe, snapshot, () => null);
  const year = entry?.year;
  const revision = entry?.revision;
  // The totals are read when the draw changes, not followed: they move with the tickets too.
  const recordNow = useEffectEvent(() => {
    if (entry) record(entry.year, { grossCents: entry.grossCents, netCents: entry.netCents });
  });

  // Writing to the device's storage is the external system this effect keeps in step.
  useEffect(() => {
    if (year !== undefined && revision !== undefined) recordNow();
  }, [year, revision]);

  return year === undefined ? NONE : pointsOf(history, year);
}
