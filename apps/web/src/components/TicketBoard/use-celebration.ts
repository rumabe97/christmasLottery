import type { TicketState } from '@christmas-lottery/lottery-engine';
import { useState } from 'react';
import { celebrates } from '@/lib/celebration';

/**
 * Whether a ticket is celebrating now, and the way to end it once its burst has played. It
 * remembers the state this page last saw, so a win watched as it happened bursts once and a
 * reload never does (lib/celebration).
 */
export function useCelebration(state: TicketState | undefined): { celebrating: boolean; done: () => void } {
  const [seen, setSeen] = useState(state);
  const [celebrating, setCelebrating] = useState(false);
  if (state !== seen) {
    setSeen(state);
    if (celebrates(seen, state)) setCelebrating(true);
  }

  return {
    celebrating,
    done: () => {
      setCelebrating(false);
    }
  };
}
