'use client';

import { useSyncExternalStore } from 'react';
import { HOLDING_ATTRIBUTE } from './holding';

// The attribute is set once, before the first paint, and kept for the page's life: a person who
// adds their first ticket keeps the layout they started with.
const subscribe = (): (() => void) => () => undefined;
const read = (): boolean => document.documentElement.hasAttribute(HOLDING_ATTRIBUTE);

/** Whether the page opened on a device that already held tickets; false on the server and while hydrating. */
export function useHolding(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}
