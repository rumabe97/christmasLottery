import type { DrawSlots, PrizeCategory, SlotId } from '@christmas-lottery/lottery-engine';
import { PRIZE_PER_DECIMO_CENTS, SLOT_IDS, slotRecord } from '@christmas-lottery/lottery-engine';

/** One row of the top prizes table: which slot, what it pays per décimo, its number once drawn. */
export interface TopPrizeRow {
  id: SlotId;
  cents: number;
  /** Null while it has not been drawn, or while no draw has been read. */
  number: string | null;
  /** The number drawn is one this device holds. */
  mine: boolean;
}

/** The prize each slot of the draw pays: every slot named, so a new one fails the types. */
const CATEGORY: Readonly<Record<SlotId, PrizeCategory>> = {
  first: 'first',
  second: 'second',
  third: 'third',
  fourth1: 'fourth',
  fourth2: 'fourth',
  fifth1: 'fifth',
  fifth2: 'fifth',
  fifth3: 'fifth',
  fifth4: 'fifth',
  fifth5: 'fifth',
  fifth6: 'fifth',
  fifth7: 'fifth',
  fifth8: 'fifth'
};

/**
 * The thirteen top prizes in the programme's order, each with the engine's amount per décimo and
 * its number when drawn. With no draw read every number is null: the table says it is not known.
 */
export function topPrizeRows(slots: DrawSlots | undefined, held: ReadonlySet<string>): TopPrizeRow[] {
  const record = slots === undefined ? undefined : slotRecord(slots);
  return SLOT_IDS.map(id => {
    const number = record?.[id] ?? null;
    return { id, cents: PRIZE_PER_DECIMO_CENTS[CATEGORY[id]], number, mine: number !== null && held.has(number) };
  });
}
