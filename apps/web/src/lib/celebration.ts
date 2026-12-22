import type { TicketState } from '@christmas-lottery/lottery-engine';

/**
 * Whether a ticket celebrates (spec 002, US4): only when this page saw it waiting and then saw it
 * win. A ticket that is already a winner when the page opens — a reload, a ticket added late —
 * has nothing new to say, so it never bursts on a reload.
 */
export function celebrates(previous: TicketState | undefined, next: TicketState | undefined): boolean {
  return next === 'won' && (previous === 'pending' || previous === 'unknown');
}

/**
 * The state a celebration watches: none until the feed has answered once. Before that the draw
 * holds only the prizes typed by hand, so a ticket the feed is about to call a winner reads
 * `pending` for a moment on a reload, and the feed's answer would look like a win just watched.
 */
export function watchedState(state: TicketState | undefined, feedRead: boolean): TicketState | undefined {
  return feedRead ? state : undefined;
}
