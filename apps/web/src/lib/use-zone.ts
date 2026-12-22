'use client';

import { useLayoutEffect, useSyncExternalStore } from 'react';
import { storageSubscription } from './storage-subscription';
import { FOLDED_ATTRIBUTE, OPEN_BY_DEFAULT, ZONES_STORAGE_KEY, isOpen, markWithout, parseZones, withChoice } from './zones';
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

/** Keeps what a zone's <details> now says, so the next visit draws it the same way. */
export function chooseZone(id: ZoneId, open: boolean): void {
  const next = withChoice(stored(), id, open);
  try {
    window.localStorage.setItem(ZONES_STORAGE_KEY, JSON.stringify(next));
    unsaved = undefined;
  } catch {
    unsaved = next;
  }
  store.notify();
}

/**
 * Opens a zone now, before something inside it takes the keyboard: its content must be laid out
 * to be focused, so the <details> opens here and React catches up on its next render.
 */
export function openZone(id: ZoneId): void {
  const details = document.querySelector(`details[data-zone="${id}"]`);
  if (details instanceof HTMLDetailsElement) details.open = true;
  chooseZone(id, true);
}

/**
 * Whether a zone is open on this device; its default on the server and while hydrating. Once the
 * zone is drawn as chosen it takes itself off the head script's mark, so the stylesheet never
 * hides a zone the person then opens.
 */
export function useZoneOpen(id: ZoneId): boolean {
  const open = useSyncExternalStore(
    store.subscribe,
    () => isOpen(stored(), id),
    () => OPEN_BY_DEFAULT[id]
  );

  useLayoutEffect(() => {
    // The hydrating render still has the server's default: wait for the chosen state.
    if (open !== isOpen(stored(), id)) return;
    const root = document.documentElement;
    const mark = markWithout(root.getAttribute(FOLDED_ATTRIBUTE), id);
    if (mark === null) root.removeAttribute(FOLDED_ATTRIBUTE);
    else root.setAttribute(FOLDED_ATTRIBUTE, mark);
  }, [id, open]);

  return open;
}
