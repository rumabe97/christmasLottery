import { NUMBER_COUNT, checkNumber, perDecimoTotal } from './check';
import type { DrawStatus } from './draw';
import { parseFeed, type FeedRefusal } from './feed';
import type { FeedFiles } from './feed-files';
import { readFeedList } from './feed-list';

interface ReplayReport {
  status: DrawStatus;
  /** How many numbers were compared: every one, 00000–99999. */
  numbers: number;
  /** Numbers whose engine total per décimo differs from the feed's official one. */
  mismatches: string[];
  pedrea: number;
  unreconciled: number;
}

export type ReplayResult = { ok: true; report: ReplayReport } | { ok: false; reason: FeedRefusal };

/**
 * The domain instrument (SC-001): parse a recorded feed, then compare what checkNumber gives
 * every one of the 100,000 numbers with the feed's official total for it (0 when it is not
 * listed). On a final list, any mismatch is a rule that is wrong.
 */
export function replay(files: FeedFiles, drawYear: number): ReplayResult {
  const parsed = parseFeed(files, drawYear);
  const official = readFeedList(files.list);
  if (!parsed.ok) return parsed;
  const { snapshot } = parsed;
  const mismatches: string[] = [];
  for (let value = 0; value < NUMBER_COUNT; value += 1) {
    const number = String(value).padStart(5, '0');
    if (perDecimoTotal(checkNumber(number, snapshot)) !== (official?.get(number) ?? 0)) mismatches.push(number);
  }
  const report = {
    status: snapshot.status,
    numbers: NUMBER_COUNT,
    mismatches,
    pedrea: snapshot.pedrea.length,
    unreconciled: snapshot.unreconciled.length
  };
  return { ok: true, report };
}
