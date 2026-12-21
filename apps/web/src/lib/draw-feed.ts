import { parseFeed, type FeedFiles, type FeedResult } from '@christmas-lottery/lottery-engine';

/** The feed's files (research § 3). The current-status file is new in 2026 and may be missing. */
export const FEED_FILES = {
  list: 'LoteriaNavidad.json',
  summary: 'LoteriaNavidadResumen.json',
  status: 'LoteriaNavidadStatus.json',
  currentStatus: 'LoteriaNavidadCurrentStatus.json'
} as const;

/** Reads one feed file: its parsed JSON, or undefined when the feed does not have it (404). */
export type FeedReader = (url: string) => Promise<unknown>;

/** A file's address under the feed's base, whether or not the base ends in a slash. */
export function feedFileUrl(base: string, file: string): string {
  return `${base.endsWith('/') ? base : `${base}/`}${file}`;
}

/** The year of the draw now running or next: the calendar year in Madrid, where the draw is held. */
export function madridYear(now: Date): number {
  return Number(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', year: 'numeric' }).format(now));
}

/**
 * The four files read at once, then the engine's parser. A reader that throws (network, timeout,
 * an answer that is not JSON) rejects the whole read: the route answers 503, never half a draw.
 */
export async function readDraw(read: FeedReader, base: string, now: Date): Promise<FeedResult> {
  const [list, summary, status, currentStatus] = await Promise.all(
    [FEED_FILES.list, FEED_FILES.summary, FEED_FILES.status, FEED_FILES.currentStatus].map(file => read(feedFileUrl(base, file)))
  );
  const files: FeedFiles = { list, summary, status, currentStatus };
  return parseFeed(files, madridYear(now));
}
