import type { DrawSnapshot } from '@christmas-lottery/lottery-engine';

/** Upstream changes every 2–5 minutes; 30 s keeps a result under a minute late (research § 4). */
export const POLL_INTERVAL_MS = 30_000;

/** Polling starts this long before the draw, so its first number is not missed. */
const PRE_START_MS = 15 * 60_000;

/** A page left open overnight checks back at least this often, in case its clock or the start moved. */
export const MAX_WAIT_MS = 60 * 60_000;

/**
 * How long to wait before asking for the draw again, or null to stop asking.
 * - no snapshot yet (the first answer failed): try again in 30 s;
 * - final: the list will not change, so never again;
 * - in progress or finished (a provisional list): every 30 s;
 * - not started: every 30 s from 15 minutes before the start, and until then wait for that moment.
 */
export function nextPollDelay(snapshot: DrawSnapshot | undefined, nowMs: number): number | null {
  if (snapshot === undefined) return POLL_INTERVAL_MS;
  if (snapshot.status === 'final') return null;
  if (snapshot.status !== 'not_started') return POLL_INTERVAL_MS;
  const windowOpensIn = Date.parse(snapshot.startsAt) - PRE_START_MS - nowMs;
  return windowOpensIn <= 0 ? POLL_INTERVAL_MS : Math.min(windowOpensIn, MAX_WAIT_MS);
}
