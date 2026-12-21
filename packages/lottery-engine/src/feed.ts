import { MAX_UNRECONCILED, defaultStartsAt, drawSnapshotSchema, emptySnapshot, type DrawSnapshot } from './draw';
import {
  feedCurrentStatusSchema,
  feedStatusSchema,
  feedSummarySchema,
  type FeedCurrentStatus,
  type FeedFiles,
  type FeedSummary
} from './feed-files';
import { readFeedList } from './feed-list';
import { drawStatusFromFeed, yearOfTimestamp } from './feed-status';
import { reconcile } from './reconcile';
import { drawnNumbers, slotsFromRecord, type DrawSlot, type DrawSlots } from './slots';

/** Why a feed answer gave no snapshot: a stable code the route may log, never the upstream body. */
export type FeedRefusal = 'invalid_file' | 'unknown_status' | 'invalid_slots' | 'too_many_unreconciled' | 'invalid_snapshot';

export type FeedResult = { ok: true; snapshot: DrawSnapshot } | { ok: false; reason: FeedRefusal };

interface ValidFiles {
  summary: FeedSummary;
  current: FeedCurrentStatus | null;
  list: ReadonlyMap<string, number>;
}

const refuse = (reason: FeedRefusal): FeedResult => ({ ok: false, reason });

function readFiles(files: FeedFiles): ValidFiles | null {
  const summary = feedSummarySchema.safeParse(files.summary);
  const current = files.currentStatus === undefined ? null : feedCurrentStatusSchema.safeParse(files.currentStatus);
  const list = readFeedList(files.list);
  if (!summary.success || list === null || !feedStatusSchema.safeParse(files.status).success || current?.success === false) return null;
  return { summary: summary.data, current: current?.data ?? null, list };
}

const toSlot = (value: number): DrawSlot => (value === -1 ? null : String(value).padStart(5, '0'));

/** numero1…numero13 → the named slots (research § 3); null when a number is drawn twice. */
function slotsOf(summary: FeedSummary): DrawSlots | null {
  const slots = slotsFromRecord({
    first: toSlot(summary.numero1),
    second: toSlot(summary.numero2),
    third: toSlot(summary.numero3),
    fourth1: toSlot(summary.numero4),
    fourth2: toSlot(summary.numero5),
    fifth1: toSlot(summary.numero6),
    fifth2: toSlot(summary.numero7),
    fifth3: toSlot(summary.numero8),
    fifth4: toSlot(summary.numero9),
    fifth5: toSlot(summary.numero10),
    fifth6: toSlot(summary.numero11),
    fifth7: toSlot(summary.numero12),
    fifth8: toSlot(summary.numero13)
  });
  const drawn = drawnNumbers(slots);
  return new Set(drawn).size === drawn.length ? slots : null;
}

function drawnSnapshot(summary: FeedSummary, list: ReadonlyMap<string, number>, base: DrawSnapshot): FeedResult {
  const slots = slotsOf(summary);
  if (slots === null) return refuse('invalid_slots');
  const { pedrea, unreconciled } = reconcile(list, slots);
  if (unreconciled.length > MAX_UNRECONCILED) return refuse('too_many_unreconciled');
  const updatedAt = new Date(summary.timestamp * 1000).toISOString();
  const snapshot = drawSnapshotSchema.safeParse({ ...base, updatedAt, slots, pedrea, unreconciled });
  return snapshot.success ? { ok: true, snapshot: snapshot.data } : refuse('invalid_snapshot');
}

/**
 * Results cannot predate the draw: a summary older than its start is last year's, whatever the
 * year of its timestamp. With a draw under way it shows as nothing drawn yet, never as a list.
 */
function staleSnapshot(summary: FeedSummary, current: FeedCurrentStatus | null, base: DrawSnapshot): DrawSnapshot | null {
  if (summary.timestamp * 1000 >= Date.parse(base.startsAt)) return null;
  return emptySnapshot(base.year, current === null ? 'not_started' : 'in_progress', base.startsAt);
}

const startsAtOf = (current: FeedCurrentStatus | null, drawYear: number): string =>
  current?.year === drawYear ? current.drawDate : defaultStartsAt(drawYear);

/**
 * The feed's four files → the snapshot of the draw of `drawYear` (passed in: the engine reads no
 * clock), or a refusal. The feed's year is LoteriaNavidadCurrentStatus.json's when it is there,
 * else the Madrid year of the summary's timestamp. A feed of another year, a draw not started,
 * or a summary written before this draw's start (it still holds another year's results) gives a
 * snapshot with nothing drawn — never last year's numbers (research § 3, year check).
 */
export function parseFeed(files: FeedFiles, drawYear: number): FeedResult {
  const valid = readFiles(files);
  if (valid === null) return refuse('invalid_file');
  const { summary, current, list } = valid;
  const summaryYear = yearOfTimestamp(summary.timestamp);
  const startsAt = startsAtOf(current, drawYear);
  if ((current?.year ?? summaryYear) !== drawYear) return { ok: true, snapshot: emptySnapshot(drawYear, 'not_started', startsAt) };
  const status = drawStatusFromFeed(current?.status ?? summary.status);
  if (status === null) return refuse('unknown_status');
  const base = emptySnapshot(drawYear, status, startsAt);
  if (status === 'not_started') return { ok: true, snapshot: base };
  const stale = staleSnapshot(summary, current, base);
  if (stale !== null) return { ok: true, snapshot: stale };
  return drawnSnapshot(summary, list, base);
}
