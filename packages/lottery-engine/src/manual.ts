import { z } from 'zod';
import { defaultStartsAt, drawSnapshotSchema, type DrawSnapshot } from './draw';
import { drawSlotsSchema, drawnNumbers, slotRecord, slotsFromRecord, type DrawSlot, type SlotId, type SlotRecord } from './slots';

const hasNoRepeat = (slots: z.infer<typeof drawSlotsSchema>): boolean => {
  const drawn = drawnNumbers(slots);
  return new Set(drawn).size === drawn.length;
};

/** The top prizes typed by hand when the feed fails (localStorage, christmas-lottery:manual-draw:v1). */
export const manualDrawSchema = z.object({
  year: drawSnapshotSchema.shape.year,
  // A number is drawn once: typed twice, it would be paid twice.
  slots: drawSlotsSchema.refine(hasNoRepeat, 'a number appears in one slot only'),
  savedAt: z.iso.datetime({ offset: true })
});

export type ManualDraw = z.infer<typeof manualDrawSchema>;

export interface MergedDraw {
  snapshot: DrawSnapshot;
  /** The hand-entry slots whose number the feed did not confirm and that gave way to it. */
  replaced: SlotId[];
}

/**
 * The 4th and 5th prizes come out in any order and the feed fills them out of order (research
 * § 3), so they merge as groups: a typed 5th prize is confirmed by the feed's 5th prizes
 * whatever position either holds it in.
 */
const GROUPS: readonly (readonly SlotId[])[] = [
  ['first'],
  ['second'],
  ['third'],
  ['fourth1', 'fourth2'],
  ['fifth1', 'fifth2', 'fifth3', 'fifth4', 'fifth5', 'fifth6', 'fifth7', 'fifth8']
];

const isDrawn = (slot: DrawSlot): slot is string => slot !== null;

interface MergeState {
  merged: SlotRecord;
  replaced: SlotId[];
  usedManual: boolean;
}

/** One group: what the feed has stays; each typed number it lacks takes a free place, if any. */
function mergeGroup(ids: readonly SlotId[], byHand: SlotRecord, inFeed: ReadonlySet<string>, state: MergeState): void {
  const feedGroup = new Set(ids.map(id => state.merged[id]).filter(isDrawn));
  const free = ids.filter(id => state.merged[id] === null);
  for (const id of ids) {
    const typed = byHand[id];
    if (typed === null || feedGroup.has(typed)) continue;
    // A number the feed has drawn in another prize, or no place left: the feed wins.
    const place = inFeed.has(typed) ? undefined : free.shift();
    if (place === undefined) {
      state.replaced.push(id);
      continue;
    }
    state.merged[place] = typed;
    state.usedManual = true;
  }
}

function mergeSlots(feed: DrawSnapshot, manual: ManualDraw): MergedDraw {
  const state: MergeState = { merged: slotRecord(feed.slots), replaced: [], usedManual: false };
  const inFeed = new Set(drawnNumbers(feed.slots));
  const byHand = slotRecord(manual.slots);
  for (const ids of GROUPS) mergeGroup(ids, byHand, inFeed, state);
  if (!state.usedManual) return { snapshot: feed, replaced: state.replaced };
  // A number typed by hand means the draw has begun, whatever a lagging feed still says.
  const status = feed.status === 'not_started' ? 'in_progress' : feed.status;
  return {
    snapshot: { ...feed, status, slots: slotsFromRecord(state.merged), source: 'manual' },
    replaced: state.replaced
  };
}

function fromManualOnly(manual: ManualDraw): DrawSnapshot {
  return {
    year: manual.year,
    status: 'in_progress',
    startsAt: defaultStartsAt(manual.year),
    updatedAt: manual.savedAt,
    slots: manual.slots,
    pedrea: [],
    unreconciled: [],
    source: 'manual'
  };
}

/**
 * A hand entry counts only for its own draw, and only once that draw has begun: prizes typed
 * before the start (a test the evening before) would otherwise show as wins on the day.
 */
function isUsable(manual: ManualDraw | null, drawYear: number, startsAt: string): manual is ManualDraw {
  return manual?.year === drawYear && Date.parse(manual.savedAt) >= Date.parse(startsAt) && drawnNumbers(manual.slots).length > 0;
}

/**
 * The feed and the hand-entered prizes together (spec US3): what the feed has wins; a typed
 * number it lacks fills a free place of its prize. Without a feed, the hand entries alone. A
 * hand entry for another year than `drawYear` is ignored.
 */
export function mergeManual(feed: DrawSnapshot | null, manual: ManualDraw | null, drawYear: number): MergedDraw | null {
  const usable = isUsable(manual, drawYear, feed?.startsAt ?? defaultStartsAt(drawYear)) ? manual : null;
  if (feed === null) return usable === null ? null : { snapshot: fromManualOnly(usable), replaced: [] };
  if (usable === null || feed.year !== drawYear) return { snapshot: feed, replaced: [] };
  return mergeSlots(feed, usable);
}
