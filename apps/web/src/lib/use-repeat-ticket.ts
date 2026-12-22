'use client';

import { useSyncExternalStore } from 'react';
import type { RepeatRequest } from './repeat-ticket';
import { repeatTicket } from './repeat-ticket';

/** The latest number a board ticket asked to add again; undefined on the server and until one is asked. */
export function useRepeatTicket(): RepeatRequest | undefined {
  return useSyncExternalStore(repeatTicket.subscribe, repeatTicket.read, () => undefined);
}
