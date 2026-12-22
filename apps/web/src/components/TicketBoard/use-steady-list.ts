import type { AnimationEvent, FocusEvent } from 'react';
import { useState } from 'react';
import type { BoardEntry } from '@/lib/board-order';
import { keepOrder } from '@/lib/board-order';

interface SteadyList {
  /** The entries in the order to show now. */
  shown: BoardEntry[];
  /** For the list: holds the order while the keyboard is inside it. */
  list: { onFocus: () => void; onBlur: (event: FocusEvent<HTMLElement>) => void };
  /** Whether a ticket has made its entrance, so a move does not replay it. */
  settled: (id: string) => boolean;
  /** For a ticket's item: marks its entrance as made once it ends. */
  onEntered: (id: string) => (event: AnimationEvent<HTMLElement>) => void;
}

/**
 * The board's list, steady under the person using it (spec 002, US4): the cards do not move while
 * the keyboard is among them, which would lose its place, and a card that moves later does not
 * make its entrance again.
 */
export function useSteadyList(entries: readonly BoardEntry[]): SteadyList {
  const [held, setHeld] = useState<readonly string[]>();
  const [entered, setEntered] = useState<ReadonlySet<string>>(() => new Set());
  const shown = keepOrder(entries, held);

  return {
    shown,
    list: {
      onFocus: () => {
        if (held === undefined) setHeld(shown.map(entry => entry.ticket.id));
      },
      onBlur: event => {
        const next = event.relatedTarget;
        if (!(next instanceof Node && event.currentTarget.contains(next))) setHeld(undefined);
      }
    },
    settled: id => entered.has(id),
    onEntered: id => event => {
      // The item's own entrance, not one of its décimo's that bubbles up to it.
      if (event.target === event.currentTarget) setEntered(previous => new Set(previous).add(id));
    }
  };
}
