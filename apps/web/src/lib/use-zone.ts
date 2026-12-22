'use client';

import { useSyncExternalStore } from 'react';
import { storageSubscription } from './storage-subscription';
import { OPEN_BY_DEFAULT, ZONES_STORAGE_KEY, applyFolded, isOpen, parseZones, withChoice } from './zones';
import type { ZoneChoices, ZoneId } from './zones';

const store = storageSubscription(ZONES_STORAGE_KEY);

// Storage can refuse (a private window, a full quota): the choices are then kept for this page
// alone, so a zone still folds when asked instead of springing back open.
let unsaved: ZoneChoices | undefined;

function stored(): ZoneChoices {
  if (unsaved !== undefined) return unsaved;
  try {
    return parseZones(window.localStorage.getItem(ZONES_STORAGE_KEY));
  } catch {
    return {};
  }
}

/**
 * Opens or closes a zone and keeps the choice. The mark on <html> changes at once, before the
 * <details> does, so the stylesheet never hides the content of a zone that is open.
 */
export function chooseZone(id: ZoneId, open: boolean): void {
  const next = withChoice(stored(), id, open);
  try {
    window.localStorage.setItem(ZONES_STORAGE_KEY, JSON.stringify(next));
    unsaved = undefined;
  } catch {
    unsaved = next;
  }
  applyFolded(document.documentElement, next);
  store.notify();
}

/**
 * Opens a zone now, before something inside it takes the keyboard: its content must be laid out
 * to be focused, so the <details> opens here and React catches up on its next render.
 */
export function openZone(id: ZoneId): void {
  chooseZone(id, true);
  const details = document.querySelector(`details[data-zone="${id}"]`);
  if (details instanceof HTMLDetailsElement) details.open = true;
}

/** Whether a zone is open on this device; its default on the server and while hydrating. */
export function useZoneOpen(id: ZoneId): boolean {
  return useSyncExternalStore(
    store.subscribe,
    () => isOpen(stored(), id),
    () => OPEN_BY_DEFAULT[id]
  );
}
