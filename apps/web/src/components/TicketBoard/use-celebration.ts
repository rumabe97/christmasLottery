import type { TicketState } from '@christmas-lottery/lottery-engine';
import { useState } from 'react';
import { celebrates, watchedState } from '@/lib/celebration';

/**
 * Whether a ticket is celebrating now, and the way to end it once its burst has played. It
 * remembers the state this page last saw once the feed had answered, so a win watched as it
 * happened bursts once and a reload never does (lib/celebration).
 */
export function useCelebration(state: TicketState | undefined, feedRead: boolean): { celebrating: boolean; done: () => void } {
  const watched = watchedState(state, feedRead);
  const [seen, setSeen] = useState(watched);
  const [celebrating, setCelebrating] = useState(false);
  if (watched !== seen) {
    setSeen(watched);
    if (celebrates(seen, watched)) setCelebrating(true);
  }

  return {
    celebrating,
    done: () => {
      setCelebrating(false);
    }
  };
}
