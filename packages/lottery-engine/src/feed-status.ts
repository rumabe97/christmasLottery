import type { DrawStatus } from './draw';

/**
 * The feed's status codes (research § 3, observed on the 2025 draw): 0 before the draw, 1 while
 * it runs, 4 once the list is complete. 2 and 3 were never observed: reading them as "finished"
 * (a provisional list) is a hypothesis. Any other code is not an answer: null.
 */
const STATUS_BY_CODE: ReadonlyMap<number, DrawStatus> = new Map([
  [0, 'not_started'],
  [1, 'in_progress'],
  [2, 'finished'],
  [3, 'finished'],
  [4, 'final']
]);

export function drawStatusFromFeed(code: number): DrawStatus | null {
  return STATUS_BY_CODE.get(code) ?? null;
}

const madridYear = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric' });

/** The year, in Madrid, of a feed timestamp in Unix seconds. */
export function yearOfTimestamp(timestampSeconds: number): number {
  return Number(madridYear.format(new Date(timestampSeconds * 1000)));
}
