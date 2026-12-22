/**
 * The arithmetic of an amount that counts up to its value (spec 002, US4). Pure: the hook that
 * drives it (use-count-up) only asks it what to show at each frame.
 */

/** How long a count lasts: long enough to see the amount climb, short enough that nobody waits for it. */
export const COUNT_UP_MS = 900;

/** Fast at first, then settling on the value: the eye reads the end, not the start. */
export function easeOut(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

export interface CountFrame {
  /** What to show now, in cents. */
  cents: number;
  /** True once the count has reached its value: `cents` is then exactly the target. */
  done: boolean;
}

/**
 * The amount to show `elapsed` milliseconds into a count from `from` to `to`. On the way it moves in
 * whole euros, so the cents never flicker; at the end it is exactly `to`, to the cent.
 */
export function countFrame(from: number, to: number, elapsed: number, duration = COUNT_UP_MS): CountFrame {
  const progress = duration <= 0 ? 1 : Math.min(Math.max(elapsed / duration, 0), 1);
  if (progress === 1) return { cents: to, done: true };
  const euros = Math.round((from + (to - from) * easeOut(progress)) / 100);
  // `|| 0` turns a -0 on the way up from a loss into 0, which is never shown signed.
  return { cents: euros * 100 || 0, done: false };
}

/** Whether a change of amount is drawn as a count: never under reduced motion, never when nothing changed. */
export function shouldCount(from: number, to: number, reducedMotion: boolean): boolean {
  return !reducedMotion && from !== to;
}
