import { z } from 'zod';
import { ticketNumberSchema } from './ticket';

/** One drawn prize: its five-digit number, or null while it has not been drawn. */
const slotSchema = ticketNumberSchema.nullable();

/** The thirteen top prizes: one 1st, 2nd and 3rd, two 4th and eight 5th (SELAE's programme). */
export const drawSlotsSchema = z.object({
  first: slotSchema,
  second: slotSchema,
  third: slotSchema,
  fourth: z.tuple([slotSchema, slotSchema]),
  fifth: z.tuple([slotSchema, slotSchema, slotSchema, slotSchema, slotSchema, slotSchema, slotSchema, slotSchema])
});

export type DrawSlots = z.infer<typeof drawSlotsSchema>;
export type DrawSlot = z.infer<typeof slotSchema>;

/** Each slot by name, in the feed's positional order numero1…numero13 (research § 3). */
export const SLOT_IDS = [
  'first',
  'second',
  'third',
  'fourth1',
  'fourth2',
  'fifth1',
  'fifth2',
  'fifth3',
  'fifth4',
  'fifth5',
  'fifth6',
  'fifth7',
  'fifth8'
] as const;

export type SlotId = (typeof SLOT_IDS)[number];
export type SlotRecord = Record<SlotId, DrawSlot>;

/** The slots by name, for code that walks all thirteen. */
export function slotRecord(slots: DrawSlots): SlotRecord {
  const [fourth1, fourth2] = slots.fourth;
  const [fifth1, fifth2, fifth3, fifth4, fifth5, fifth6, fifth7, fifth8] = slots.fifth;
  return {
    first: slots.first,
    second: slots.second,
    third: slots.third,
    fourth1,
    fourth2,
    fifth1,
    fifth2,
    fifth3,
    fifth4,
    fifth5,
    fifth6,
    fifth7,
    fifth8
  };
}

/** The inverse of slotRecord. */
export function slotsFromRecord(record: SlotRecord): DrawSlots {
  return {
    first: record.first,
    second: record.second,
    third: record.third,
    fourth: [record.fourth1, record.fourth2],
    fifth: [record.fifth1, record.fifth2, record.fifth3, record.fifth4, record.fifth5, record.fifth6, record.fifth7, record.fifth8]
  };
}

/** The drawn numbers, in slot order, without the empty slots. */
export function drawnNumbers(slots: DrawSlots): string[] {
  return SLOT_IDS.map(id => slotRecord(slots)[id]).filter(slot => slot !== null);
}

export const EMPTY_SLOTS: DrawSlots = {
  first: null,
  second: null,
  third: null,
  fourth: [null, null],
  fifth: [null, null, null, null, null, null, null, null]
};
