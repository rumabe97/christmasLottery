import type { DrawSlots, SlotId } from '@christmas-lottery/lottery-engine';
import { PRIZE_PER_DECIMO_CENTS, SLOT_IDS, slotRecord } from '@christmas-lottery/lottery-engine';

/** The prizes with a slot of their own in the draw: one 1st, 2nd and 3rd, two 4th, eight 5th. */
export type TopCategory = 'first' | 'second' | 'third' | 'fourth' | 'fifth';

/** One row of the top prizes table: which slot, what it pays per décimo, its number once drawn. */
export interface TopPrizeRow {
  id: SlotId;
  category: TopCategory;
  cents: number;
  /** Null while it has not been drawn. */
  number: string | null;
  /** The number drawn is one this device holds. */
  mine: boolean;
}

export function categoryOf(id: SlotId): TopCategory {
  if (id.startsWith('fourth')) return 'fourth';
  if (id.startsWith('fifth')) return 'fifth';
  return id === 'first' || id === 'second' ? id : 'third';
}

/**
 * The thirteen top prizes in the programme's order, each with the engine's amount per décimo and
 * its number when drawn. With no draw read yet every one is pending.
 */
export function topPrizeRows(slots: DrawSlots | undefined, held: ReadonlySet<string>): TopPrizeRow[] {
  const record = slots === undefined ? undefined : slotRecord(slots);
  return SLOT_IDS.map(id => {
    const category = categoryOf(id);
    const number = record?.[id] ?? null;
    return { id, category, cents: PRIZE_PER_DECIMO_CENTS[category], number, mine: number !== null && held.has(number) };
  });
}
