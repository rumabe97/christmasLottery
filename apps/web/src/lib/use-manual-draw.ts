'use client';

import type { DrawSlots, ManualDraw } from '@christmas-lottery/lottery-engine';
import { useSyncExternalStore } from 'react';
import { madridYear } from './draw-feed';
import { isEmptyEntry } from './manual-entry';
import { MANUAL_STORAGE_KEY, parseManualDraw, serializeManualDraw } from './manual-draw-storage';

const subscribers = new Set<() => void>();
let remembered: { raw: string | null; manual: ManualDraw | null } = { raw: null, manual: null };

// Last year's entry is not this year's: it never fills the form, where saving would re-stamp it.
// Read in the browser only (the server snapshot is null), so the page stays prerendered.
function ofThisYear(manual: ManualDraw | null): ManualDraw | null {
  return manual?.year === madridYear(new Date()) ? manual : null;
}

// The same parsed entry is returned while the stored string is unchanged: React compares
// snapshots by identity, and a fresh object each time would re-render forever.
function current(): ManualDraw | null {
  const raw = window.localStorage.getItem(MANUAL_STORAGE_KEY);
  if (raw !== remembered.raw) remembered = { raw, manual: ofThisYear(parseManualDraw(raw)) };
  return remembered.manual;
}

function subscribe(listener: () => void): () => void {
  subscribers.add(listener);
  // Another tab saving or clearing is a change here too.
  const onStorage = (event: StorageEvent): void => {
    if (event.key === MANUAL_STORAGE_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    subscribers.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function notify(): void {
  for (const listener of subscribers) listener();
}

function clear(): void {
  window.localStorage.removeItem(MANUAL_STORAGE_KEY);
  notify();
}

function save(slots: DrawSlots): void {
  if (isEmptyEntry(slots)) {
    clear();
    return;
  }
  const now = new Date();
  window.localStorage.setItem(MANUAL_STORAGE_KEY, serializeManualDraw({ year: madridYear(now), slots, savedAt: now.toISOString() }));
  notify();
}

/** The prizes typed by hand and kept on this device; null on the server, in the first paint and when there are none. */
export function useManualDraw(): { manual: ManualDraw | null; save: (slots: DrawSlots) => void; clear: () => void } {
  const manual = useSyncExternalStore(subscribe, current, () => null);
  return { manual, save, clear };
}
